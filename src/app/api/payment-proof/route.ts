import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { isClerkConfigured } from "@/lib/admin-auth";
import { saveUploadedImage } from "@/lib/uploads";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(req: Request) {
  try {
    if (isClerkConfigured()) {
      const { userId } = await auth();
      if (!userId) {
        return NextResponse.json(
          { error: "Please sign in or sign up before uploading payment proof." },
          { status: 401 }
        );
      }
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a receipt screenshot to upload." },
        { status: 400 }
      );
    }

    const mimeType = file.type.toLowerCase();
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Upload JPG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Screenshot must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const filename = `proof-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    await saveUploadedImage(filename, mimeType, Buffer.from(arrayBuffer));

    return NextResponse.json(
      { url: `/api/uploads/${filename}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to upload payment receipt." },
      { status: 500 }
    );
  }
}
