
import { GoogleGenAI, Modality } from "@google/genai";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateImageForWord = async (letter: string, word: string, style: string): Promise<string> => {
  const ai = getAiClient();
  
  let stylePrompt = "";
  switch (style) {
    case 'Fairy':
      stylePrompt = "magical fairy-tale aesthetic, ethereal glowing lights, sparkles, whimsical storybook illustration style";
      break;
    case 'Vehicle':
      stylePrompt = "dynamic automotive photography, mechanical detail, chrome reflections, professional car commercial style";
      break;
    case 'Flower':
      stylePrompt = "macro botanical photography, ultra-detailed petals, morning dew drops, vibrant garden aesthetic";
      break;
    case 'Space':
      stylePrompt = "cinematic space exploration style, cosmic nebula background, starry galaxy, futuristic sci-fi lighting";
      break;
    case 'Ocean':
      stylePrompt = "underwater National Geographic style photography, sun rays through blue water, aquatic life, highly detailed bubbles";
      break;
    default:
      stylePrompt = "National Geographic style professional photography, cinematic lighting, 8k resolution, photorealistic, sharp focus";
  }

  const prompt = `A single, high-resolution, professional photographic image of a ${word}. 
  Visual Style: ${stylePrompt}. 
  The composition is clean and centered. No text, no letters, no logos, no humans. Focus on realistic textures and lifelike details.`;
  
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
    throw new Error("Failed to extract image data.");
  } catch (error) {
    console.error("AI Generation Error:", error);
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
    console.error("Audio generation error:", error);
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
