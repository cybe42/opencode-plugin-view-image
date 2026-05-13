import { tool } from "@opencode-ai/plugin";
import fs from "fs/promises";
import path from "path";

export const ViewImagePlugin = async () => {
  return {
    tool: {
      "view_image": tool({
        description: "View an image file by injecting it into the context window as a base64 encoded string. Use this to see images if the default read tool fails.",
        args: {
          filePath: tool.schema.string().describe("The absolute path to the image file to view")
        },
        async execute(params) {
          try {
            const data = await fs.readFile(params.filePath);
            const base64 = data.toString('base64');
            let mimeType = "image/png";
            const ext = path.extname(params.filePath).toLowerCase();
            if (ext === ".jpg" || ext === ".jpeg") mimeType = "image/jpeg";
            else if (ext === ".webp") mimeType = "image/webp";
            else if (ext === ".gif") mimeType = "image/gif";
            return {
              output: `Attached image from ${params.filePath}`,
              attachments: [
                {
                  type: "file",
                  mime: mimeType,
                  url: `data:${mimeType};base64,${base64}`,
                  filename: path.basename(params.filePath)
                }
              ]
            };
          } catch (err) {
            return { output: `Error reading image: ${err.message}` };
          }
        }
      })
    }
  };
};

export default ViewImagePlugin;
