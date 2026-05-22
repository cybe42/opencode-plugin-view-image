import { tool } from "@opencode-ai/plugin";
import fs from "fs/promises";
import path from "path";

export const ViewImagePlugin = async () => {
  return {
    tool: {
      "view_image": tool({
        description: "Reads a local image file and displays it in the chat. Use this tool when you need to look at an image, analyze a screenshot, or inspect visual assets.",
        args: {
          filePath: tool.schema.string().describe("The absolute path to the image file to view")
        },
        async execute(params) {
          try {
            const data = await fs.readFile(params.filePath);
            
            if (data.length === 0) {
              return { output: `Error: The image file at ${params.filePath} is empty (0 bytes).` };
            }

            if (data.length < 4) {
              return { output: `Error: The file at ${params.filePath} is too small to be a valid image.` };
            }

            // Validate magic bytes to prevent API errors on corrupted/text files
            const header = data.toString('hex', 0, 4).toUpperCase();
            let isValid = false;
            let mimeType = "image/png";

            if (header.startsWith('89504E47')) {
              isValid = true;
              mimeType = "image/png";
            } else if (header.startsWith('FFD8FF')) {
              isValid = true;
              mimeType = "image/jpeg";
            } else if (header.startsWith('47494638')) {
              isValid = true;
              mimeType = "image/gif";
            } else if (header.startsWith('52494646')) {
              const webpHeader = data.toString('hex', 8, 12).toUpperCase();
              if (webpHeader === '57454250') {
                isValid = true;
                mimeType = "image/webp";
              }
            }

            if (!isValid) {
              return { output: `Error: The file at ${params.filePath} does not appear to be a valid image (invalid file signature). Passing invalid images will cause the API to reject the request.` };
            }

            const base64 = data.toString('base64');
            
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
