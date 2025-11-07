import { GoogleGenAI, Modality } from "@google/genai";
import { UploadedImage, MergeSettings, ImagePart } from '../types';

const fileToGenerativePart = async (file: File): Promise<ImagePart> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      }
    };
    reader.readAsDataURL(file);
  });
  const data = await base64EncodedDataPromise;
  return {
    inlineData: {
      data,
      mimeType: file.type,
    },
  };
};

const constructPrompt = (settings: MergeSettings): string => {
  let prompt = `
    You are a world-class expert photo editor. Your task is to seamlessly merge multiple provided images into a single, realistic, studio-quality group portrait.

    **Instructions:**
    - **Use the first image as the primary background** and environment. All other people must be placed within this scene.
    - Carefully and precisely extract the people from the subsequent images.
  `;
  
  if (settings.generateFullBody) {
    prompt += `
    - **Full Body Generation:** If any of the provided people photos are portraits, half-body, or passport-style, you must realistically generate the rest of their body and a complete, context-appropriate outfit. The generated body should be proportional and the outfit should logically match the visible clothing. The generated person should be standing naturally in the scene.
    `;
  }
  
  prompt += `
    - Integrate the extracted people (including any generated full bodies) naturally into the background of the first image. Pay close attention to scale, proportion, and positioning to create a believable group composition.
    - **CRITICAL: Maintain 100% facial integrity and identity.** The faces, expressions, skin texture, wrinkles, beards, and hair of each person must remain identical to their original photos. Do not alter, smooth, or reshape their appearance in any way.
    - **Preserve Outfit Accuracy:** All clothing details—collars, fabric folds, textures, stitching, and colors—must be perfectly maintained from the original photos. For any generated portions of outfits, ensure they are realistic and consistent. Avoid any AI-generated smoothness or plastic-like textures on clothes.
    - **Harmonize Lighting:** Adjust the lighting, shadows, and color temperature of the added people to perfectly match the lighting conditions of the background image. The final result must look like it was captured with a single camera in one session.
    - The final output must look like a real, professionally taken photograph, not an AI composite or edited image.
  `;

  if (settings.backgroundBlur) {
    prompt += "\n- **Apply a soft, realistic blur (bokeh) to the background** to create a professional portrait feel, making the subjects stand out.";
  }

  switch (settings.lighting) {
    case 'warm':
      prompt += "\n- **Adjust the overall color grading for a warm, balanced tone**, similar to golden hour lighting.";
      break;
    case 'natural':
      prompt += "\n- **Ensure the lighting is natural and soft**, as if taken outdoors on a slightly overcast day.";
      break;
    case 'dramatic':
      prompt += "\n- **Create a more dramatic lighting effect with higher contrast** and defined shadows, while still looking realistic.";
      break;
    case 'studio':
    default:
      prompt += "\n- **Emulate professional indoor studio lighting** with balanced, diffused light and soft shadows.";
      break;
  }

  const outputSpecs = [];

  if (settings.enhanceQuality) {
    outputSpecs.push("- **Enhance the overall image quality to achieve a rich, ultra-HD look.** Sharpen details subtly without over-processing. Fix any minor blurriness from the source images to produce a crisp final image.");
  }
  
  switch (settings.aspectRatio) {
    case 'portrait':
      outputSpecs.push("- **The final image MUST have a vertical A4 portrait aspect ratio (approximately 210:297).**");
      break;
    case 'landscape':
      outputSpecs.push("- **The final image MUST have a horizontal A4 landscape aspect ratio (approximately 297:210).**");
      break;
    case 'original':
    default:
      // No explicit instruction, let the model decide based on input
      break;
  }
  
  if(outputSpecs.length > 0) {
      prompt += "\n\n**Output Specifications:**\n" + outputSpecs.join("\n");
  }

  prompt += "\n\nProduce the final merged photograph."

  return prompt;
};

export const editImage = async (
  imageDataUrl: string,
  prompt: string
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const mimeType = imageDataUrl.match(/data:(.*);base64,/)?.[1] ?? 'image/png';
  const base64Data = imageDataUrl.split(',')[1];

  const imagePart = {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
  
  const editPrompt = `
    You are an expert photo editor. You are given an existing photograph. Your task is to apply a targeted edit based on the user's request, while preserving the overall realism and quality of the image.

    **User's Request:** "${prompt}"

    **CRITICAL RULES:**
    - **Preserve Identity:** Do NOT change the faces, expressions, or identities of the people in the photo. They must remain 100% identical.
    - **Maintain Realism:** The edit must be seamless and look like a natural part of the photograph. Avoid any AI-generated artifacts or overly smooth textures.
    - **MAINTAIN ASPECT RATIO:** The output image's aspect ratio MUST be identical to the input image's aspect ratio. Do not crop or change the dimensions.
    - **Apply the Edit:** Fulfill the user's request accurately and subtly. The output should still look like a real photo.

    Produce the edited photograph.
  `;

  const promptPart = { text: editPrompt };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [imagePart, promptPart]
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });
  
  // Fix: Safely access response data according to Gemini guidelines.
  const candidate = response.candidates?.[0];
  if (candidate) {
    for (const part of candidate.content.parts) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }
  }
  
  throw new Error('No image was generated by the API for the edit request.');
};


export const mergeImages = async (
  baseImage: UploadedImage,
  personImages: UploadedImage[],
  settings: MergeSettings
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const baseImagePart = await fileToGenerativePart(baseImage.file);
  const personImageParts = await Promise.all(
    personImages.map(img => fileToGenerativePart(img.file))
  );

  const promptPart = { text: constructPrompt(settings) };
  
  const allParts = [baseImagePart, ...personImageParts, promptPart];

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: allParts
    },
    config: {
        responseModalities: [Modality.IMAGE],
    },
  });

  // Fix: Safely access response data according to Gemini guidelines.
  const candidate = response.candidates?.[0];
  if (candidate) {
    for (const part of candidate.content.parts) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }
  }
  
  throw new Error('No image was generated by the API.');
};
