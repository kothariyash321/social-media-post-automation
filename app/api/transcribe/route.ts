import { runTranscribe } from "@/lib/pipeline";
import { formatApiError } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const { upload_id } = await req.json();
    if (!upload_id) {
      return Response.json({ error: "upload_id is required" }, { status: 400 });
    }
    await runTranscribe(upload_id);
    return Response.json({ success: true });
  } catch (e) {
    return Response.json(
      { error: formatApiError(e) },
      { status: 500 }
    );
  }
}
