import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import pdfParse from "pdf-parse";
import { extractResumeData } from "@/lib/gemini";

export async function POST(req: NextRequest) {
    const session = await auth();

    if (!session?.user?.id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get("resume") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // validate file type
        const allowedTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                { error: "Only PDF and DOC files are allowed" },
                { status: 400 }
            );
        }

        // max 5MB
        if (file.size > 5 * 1024 * 1024) {
            return NextResponse.json(
                { error: "File too large. Max 5MB." },
                { status: 400 }
            );
        }

        const uploadDir = process.env.UPLOAD_DIR || "./uploads";
        await mkdir(uploadDir, { recursive: true });

        const ext = path.extname(file.name);
        const filename = `${uuidv4()}${ext}`;
        const filePath = path.join(uploadDir, filename);

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        await writeFile(filePath, buffer);

        let extractedSkills = null;
        let extractedProjects = null;
        let roleAlignment = null;

        // Extract text if PDF and run analysis
        if (file.type === "application/pdf") {
            try {
                const user = await prisma.user.findUnique({
                    where: { id: session.user.id },
                    select: { roleType: true, techRole: true }
                });

                if (user?.roleType && user?.techRole) {
                    const parsedPdf = await pdfParse(buffer);
                    if (parsedPdf.text) {
                        const extracted = await extractResumeData(
                            parsedPdf.text,
                            user.roleType,
                            user.techRole
                        );

                        if (extracted) {
                            extractedSkills = extracted.extractedSkills;
                            extractedProjects = extracted.extractedProjects;
                            roleAlignment = extracted.roleAlignment;
                        }
                    }
                }
            } catch (parseErr) {
                console.error("PDF Parsing or Extraction Error:", parseErr);
                // Do not throw, keep saving the file
            }
        }

        // upsert resume record
        await prisma.resume.upsert({
            where: { userId: session.user.id },
            update: {
                filePath,
                originalName: file.name,
                extractedSkills,
                extractedProjects,
                roleAlignment,
            },
            create: {
                userId: session.user.id,
                filePath,
                originalName: file.name,
                extractedSkills,
                extractedProjects,
                roleAlignment,
            },
        });

        return NextResponse.json({ success: true, filename: file.name });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Upload failed" },
            { status: 500 }
        );
    }
}
