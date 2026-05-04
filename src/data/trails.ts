/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Trail {
  id: string;
  name: string;
  difficulty: 'easy' | 'moderate' | 'hard';
  distance: number; // km
  elevation: number; // meters
  time: number; // estimated minutes
  coordinates: [number, number][]; // Path coordinates
  startPoint: [number, number];
  description: string;
  transport?: {
    bus: string;
    car: string;
    foot: string;
  };
  safetyBriefing?: {
    weather: string;
    gear: string[];
    rule: string;
    proTip: string;
  };
}

export const TRAILS: Trail[] = [
  {
    id: 'kok-tobe',
    name: 'Kok-Tobe Path',
    difficulty: 'easy',
    distance: 2.5,
    elevation: 200,
    time: 60,
    startPoint: [43.2346, 76.9749],
    coordinates: [
      [43.2346, 76.9749], [43.235, 76.976], [43.234, 76.978], [43.236, 76.980],
      [43.235, 76.982], [43.233, 76.984], [43.232, 76.985], [43.231, 76.988],
      [43.230, 76.992]
    ],
    description: 'A gentle slope with panoramic city views. Perfect for families and casual walkers.'
  },
  {
    id: 'medeu-stairs',
    name: 'Medeu Health Stairs',
    difficulty: 'moderate',
    distance: 1.5,
    elevation: 350,
    time: 45,
    startPoint: [43.1578, 77.0591],
    coordinates: [
      [43.1578, 77.0591], [43.157, 77.0595], [43.1565, 77.0592], [43.156, 77.060],
      [43.1555, 77.0598], [43.155, 77.060], [43.154, 77.061], [43.153, 77.0615],
      [43.152, 77.062]
    ],
    description: 'Iconic 842 steps leading to the top of the Medeu dam. High intensity cardio.'
  },
  {
    id: 'shymbulak-mora',
    name: 'Shymbulak to Mynzhylky',
    difficulty: 'hard',
    distance: 6.0,
    elevation: 800,
    time: 180,
    startPoint: [43.1287, 77.0805],
    coordinates: [
      [43.1287, 77.0805], [43.125, 77.083], [43.120, 77.085], [43.118, 77.088],
      [43.115, 77.090], [43.112, 77.095], [43.108, 77.098], [43.105, 77.102],
      [43.102, 77.105], [43.098, 77.108], [43.095, 77.112], [43.090, 77.115],
      [43.085, 77.120]
    ],
    description: 'A high-altitude trail with rocky terrain. Requires proper hiking boots and physical preparation.'
  },
  {
    id: 'furmanov-peak',
    name: 'Furmanov Peak (Swing)',
    difficulty: 'hard',
    distance: 9.5,
    elevation: 1200,
    time: 300,
    startPoint: [43.1578, 77.0591],
    coordinates: [
      [43.1578, 77.0591],
      [43.165, 77.080],
      [43.172, 77.100],
      [43.185, 77.125]
    ],
    description: 'Famous for the mountain swing. Challenging ascent with spectacular views of the Trans-Ili Alatau.'
  }
];
