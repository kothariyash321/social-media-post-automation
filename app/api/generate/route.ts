import { runGenerate } from "@/lib/pipeline";
import type { GenerateRequest } from "@/lib/types";
import { formatApiError } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const { upload_id, content } = (await req.json()) as GenerateRequest;
    if (!upload_id || content === undefined) {
      return Response.json(
        { error: "upload_id and content are required" },
        { status: 400 }
      );
    }
    await runGenerate(upload_id, content);
    return Response.json({
      success: true,
      platforms: ["linkedin", "instagram", "x", "youtube"],
    });
  } catch (e) {
    return Response.json(
      { error: formatApiError(e) },
      { status: 500 }
    );
  }
}
