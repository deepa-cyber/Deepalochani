
import { GoogleGenAI, Modality } from "@google/genai";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImageForWord = async (letter: string, word: string, style: string): Promise<string> => {
  const ai = getAiClient();
  
  let stylePrompt = "";
  switch (style) {
    case 'Fairy':
      stylePrompt = "magical, ethereal fairy-tale aesthetic with sparkles and soft glowing light";
      break;
    case 'Vehicle':
      stylePrompt = "mechanical detail, dynamic movement, automotive photography style";
      break;
    case 'Flower':
      stylePrompt = "botanical garden aesthetic, macro floral photography, vibrant petals";
      break;
    case 'Space':
      stylePrompt = "cosmic background, nebula clouds, cinematic sci-fi lighting";
      break;
    case 'Ocean':
      stylePrompt = "underwater photography, sunbeams through water, aquatic atmosphere";
      break;
    default:
      stylePrompt = "highly realistic, professional photography, cinematic lighting, sharp focus, 8k resolution";
  }

  const prompt = `A highly realistic, professional photographic image of a ${word}. 
  Style details: ${stylePrompt}. 
  The image should be centered, clean composition, no text, no letters, no watermark. 
  Focus on high detail and lifelike textures.`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Image generation failed:", error);
    throw error;
  }
};

export const speakText = async (text: string): Promise<void> => {
  const ai = getAiClient();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly and happily: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const audioBuffer = await decodeAudioData(bytes, audioContext, 24000, 1);
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    }
  } catch (error) {
    console.error("Speech generation failed:", error);
  }
};

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
