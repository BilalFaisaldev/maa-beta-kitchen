import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { saveUploadedImage } from "@/lib/uploads";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const mimeType = file.type.toLowerCase();
    const ext = MIME_TO_EXT[mimeType];
    if (!ext) {
      return NextResponse.json(
        { error: "Unsupported format. Use JPG, PNG, WebP, GIF, or AVIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const baseName = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);

    const filename = `dish-${Date.now()}-${baseName || "photo"}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    await saveUploadedImage(filename, mimeType, Buffer.from(arrayBuffer));

    return NextResponse.json(
      { url: `/api/uploads/${filename}`, filename },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
