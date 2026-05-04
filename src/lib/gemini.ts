/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function getTrailRecommendations(quiz: {time: string, gear: string, fitness: string}, lang: string, userLoc: string | null) {
  try {
    const prompt = `
      You are an expert Almaty mountain guide. 
      Recommend 3-4 DIFFERENT real mountain trails in the Trans-Ili Alatau (Almaty) 
      based on these quiz results: 
      - Available Time: ${quiz.time}
      - Gear: ${quiz.gear}
      - Fitness Level: ${quiz.fitness}
      
      User's location: ${userLoc || 'Almaty Center'}.
      Language: ${lang}.

      Return ONLY a JSON object with this structure (translate text values to ${lang}):
      {
        "recommendations": [
          {
            "name": "Name of Trail",
            "difficulty": "easy" | "moderate" | "hard",
            "distance": number (km),
            "elevation": number (meters),
            "time": number (total duration in minutes),
            "startPoint": [latitude, longitude],
            "coordinates": [[lat, lng], [lat, lng], ... (at least 15 coordinates representing the path)],
            "description": "Short catchy description",
            "transport": {
              "bus": "Bus info",
              "car": "Driving info",
              "foot": "Walking info"
            },
            "safetyBriefing": {
              "weather": "Current mountain weather condition",
              "gear": ["item 1", "item 2", "item 3"],
              "rule": "Critical safety rule",
              "proTip": "Local secret"
            }
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });
    
    const text = response.text;
    const data = JSON.parse(text || '{"recommendations": []}');
    return data.recommendations || [];
  } catch (error) {
    console.error('Trail recommendation failed:', error);
    return [];
  }
}
