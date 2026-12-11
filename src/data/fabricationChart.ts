import { FabricationTask, TechCode } from '../types/workshop';

export interface FabricationTaskTemplate {
  templateId: string;
  title: string;
  days: number | null;
  owner: TechCode;
  collaborators?: TechCode[];
  sequenceDay: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  sequenceEndDay?: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  isNextTrailerParallel: boolean;
}

/**
 * Exact master build chart from Serenity_GANTT_chart.pdf.
 * Sequence runs 1 -> 7 per technician (NG, M, Z, C, B).
 * `isNextTrailerParallel` marks yellow-highlighted cells for concurrent next-trailer manufacturing.
 */
export const MASTER_FABRICATION_CHART: FabricationTaskTemplate[] = [
  // --- NG: New Guy (Apprentice) ---
  {
    templateId: 'ng-1',
    title: 'Build Chassis into roller (Fit springs, axle, leveling jacks, jockey wheel, brake cables, wheels, 5core cable)',
    days: 0.5,
    owner: 'NG',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'ng-2',
    title: 'Hang Doors and Fit Locks',
    days: null,
    owner: 'NG',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'ng-3',
    title: 'Bend all Ali',
    days: 1,
    owner: 'NG',
    sequenceDay: 1,
    sequenceEndDay: 2,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-4',
    title: 'Clean 3mm laser parts',
    days: 0.5,
    owner: 'NG',
    sequenceDay: 2,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-5',
    title: 'Round off Ali corners',
    days: 0.5,
    owner: 'NG',
    sequenceDay: 3,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-6',
    title: 'Build Ali Shell (Sand parts, Sika, rivet, counter sink)',
    days: 2,
    owner: 'NG',
    sequenceDay: 3,
    sequenceEndDay: 4,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-7',
    title: 'Clean Ali shell for paint prep (Water seal, seal joints, replace necessary rivets with counter sink, Seal all rivets)',
    days: 1,
    owner: 'NG',
    sequenceDay: 5,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-8',
    title: 'Prep for paint (positioning, remove wheels, sand, wash, dry, hang, mask)',
    days: 0.5,
    owner: 'NG',
    sequenceDay: 6,
    isNextTrailerParallel: true,
  },
  {
    templateId: 'ng-9',
    title: 'Paint Body and doors (primer, 2k, Raptor)',
    days: 1,
    owner: 'NG',
    sequenceDay: 7,
    isNextTrailerParallel: true,
  },

  // --- M: Matthew ---
  {
    templateId: 'm-1',
    title: 'Vin number',
    days: 0.25,
    owner: 'M',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-2',
    title: 'Install locks',
    days: 0.25,
    owner: 'M',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-3',
    title: 'Make Fridge slide (Build and weld Fridge base, Hen rack, kitchen bracket)',
    days: 1,
    owner: 'M',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-4',
    title: 'Make wash basin (bend, weld, sand and file, rivet square tubing leg)',
    days: 0.5,
    owner: 'M',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-5',
    title: 'Make Fridge leg (telescopic, aus clamp, rubber foot, hinge, clip)',
    days: 0.25,
    owner: 'M',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-6',
    title: 'Send Chassis and Parts for Powder Coating (also Bend and Prep Chequired step plate)',
    days: null,
    owner: 'M',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-7',
    title: 'Spare wheel hanger',
    days: 0.25,
    owner: 'M',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-8',
    title: 'Fridge slide and leg',
    days: 0.25,
    owner: 'M',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-9',
    title: 'Fridge (strap down, run 220v cable, cable tie to fridge, tidy up cable)',
    days: 0.25,
    owner: 'M',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-10',
    title: 'Kitchenette (fit side plates on hinges, install, fit leg)',
    days: 0.25,
    owner: 'M',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-11',
    title: 'Chequired step plate',
    days: 0.5,
    owner: 'M',
    collaborators: ['Z'],
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-12',
    title: 'Hitch and brake system (torque to spec)',
    days: 0.25,
    owner: 'M',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-13',
    title: 'Vin Tag',
    days: 0.25,
    owner: 'M',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-14',
    title: 'Water system (Incl Geyser, Mixer, Pump etc.)',
    days: null,
    owner: 'M',
    sequenceDay: 5,
    sequenceEndDay: 6,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-15',
    title: 'Bolt Check',
    days: 0.25,
    owner: 'M',
    sequenceDay: 6,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-16',
    title: 'Leak test',
    days: 0.5,
    owner: 'M',
    collaborators: ['C', 'B'],
    sequenceDay: 6,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-17',
    title: 'Plumbing check',
    days: 0.5,
    owner: 'M',
    sequenceDay: 7,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'm-18',
    title: 'Quality control',
    days: 0.5,
    owner: 'M',
    sequenceDay: 7,
    isNextTrailerParallel: false,
  },

  // --- Z: Zamzi ---
  {
    templateId: 'z-1',
    title: 'Cut steel for chassis and frames (76x50, 38x38, 38x25, 25x19)',
    days: 1,
    owner: 'Z',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-2',
    title: 'Weld all chassis (include supplied spring hangers, include supplied brake bias bracket)',
    days: 1.5,
    owner: 'Z',
    sequenceDay: 2,
    sequenceEndDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-3',
    title: 'Weld all awning brackets 2X',
    days: 0.25,
    owner: 'Z',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-4',
    title: 'Weld all spare wheel hanger',
    days: 0.25,
    owner: 'Z',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-5',
    title: 'Weld all frames (main rear, main front, bed door)',
    days: 1,
    owner: 'Z',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-6',
    title: 'Weld all doors (all corners, sand and file clean)',
    days: 1,
    owner: 'Z',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-7',
    title: 'Build doors (Roof, garage, pantry, bed, trap door, main door, include internal braces)',
    days: 1,
    owner: 'Z',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-8',
    title: 'Wiring, brake and lights cable (male plug to vehicle, rear lights)',
    days: 0.5,
    owner: 'Z',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-9',
    title: 'Wiring, 12volt (All Cables, Anderson plugs, LED lights, 12 volt socket, usb charger, fittings for inverter)',
    days: 0.5,
    owner: 'Z',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-10',
    title: 'Inverter (strap down, charge, test)',
    days: 0.25,
    owner: 'Z',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'z-11',
    title: 'Floor',
    days: 0.5,
    owner: 'Z',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },

  // --- C: Charles ---
  {
    templateId: 'c-1',
    title: 'Prep axle (drill holes)',
    days: 0.25,
    owner: 'C',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-2',
    title: 'Cut and prep carpets and rubber',
    days: 1,
    owner: 'C',
    sequenceDay: 1,
    sequenceEndDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-3',
    title: 'Install Carpets',
    days: 1,
    owner: 'C',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-4',
    title: 'Make up P strips',
    days: 0.5,
    owner: 'C',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-5',
    title: 'Aircon (replace 16amp plug, strap down, install vent, exit duct, condensor pipe, wall brace)',
    days: 0.25,
    owner: 'C',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-6',
    title: 'P strips and buttons',
    days: 0.25,
    owner: 'C',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-7',
    title: 'Build Pantry (Cut pvc board, include ali edgings)',
    days: 1,
    owner: 'C',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-8',
    title: 'Reflective tape',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-9',
    title: 'Tread strips',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-10',
    title: 'Number plate holder',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-11',
    title: 'Triangles',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-12',
    title: 'Wash basin holder',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-13',
    title: 'Veridot',
    days: 0.25,
    owner: 'C',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-14',
    title: 'Seal Tent',
    days: 0.5,
    owner: 'C',
    sequenceDay: 6,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'c-15',
    title: 'Paint Body and doors (primer, 2k, Raptor)',
    days: 1,
    owner: 'C',
    sequenceDay: 7,
    isNextTrailerParallel: true,
  },

  // --- B: Ben ---
  {
    templateId: 'b-1',
    title: 'Hang Doors and Fit Locks',
    days: null,
    owner: 'B',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-2',
    title: 'Install Rubber (roof, garage, bed, fridge, pantry, main door)',
    days: 1,
    owner: 'B',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-3',
    title: 'Door slam plate (trim lock opening to fit)',
    days: 0.5,
    owner: 'B',
    sequenceDay: 1,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-4',
    title: 'Install Awning mounts',
    days: null,
    owner: 'B',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-5',
    title: 'Bed Cables (trim to size, include 3x ferrules per end)',
    days: 0.25,
    owner: 'B',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-6',
    title: 'Install Bed Canvas incl tubular frame plus mounting bracket',
    days: 0.5,
    owner: 'B',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-7',
    title: 'Build roof (install tent top as per design, install pull down strap, rubber sides, hinges, seal with clear silicone)',
    days: 1,
    owner: 'B',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-8',
    title: 'Tent eyelets',
    days: 0.25,
    owner: 'B',
    sequenceDay: 2,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-9',
    title: 'Install Garage door (include shocks)',
    days: 0.5,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-10',
    title: 'Pantry Cables',
    days: 0.25,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-11',
    title: 'Install roof and roof tent',
    days: 0.5,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-12',
    title: 'Cupboard canvas',
    days: 0.25,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-13',
    title: 'Door Canvas holder',
    days: 0.25,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-14',
    title: 'Mozzy net',
    days: 0.25,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-15',
    title: 'Bed trap door canvas strip',
    days: 0.25,
    owner: 'B',
    sequenceDay: 3,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-16',
    title: 'Seal Roof Rubber with Sika',
    days: null,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-17',
    title: 'Cargo Rails',
    days: 0.25,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-18',
    title: 'Mud Flaps',
    days: 0.25,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-19',
    title: 'Awning (trim rope to size, trim strap to size)',
    days: 0.25,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-20',
    title: 'Over centers',
    days: 0.25,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-21',
    title: 'Spring rod holders',
    days: 0.25,
    owner: 'B',
    sequenceDay: 4,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-22',
    title: 'Roof shox',
    days: 0.25,
    owner: 'B',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-23',
    title: 'Door Rubbers',
    days: 0.5,
    owner: 'B',
    sequenceDay: 5,
    isNextTrailerParallel: false,
  },
  {
    templateId: 'b-24',
    title: 'Paint Body and doors (primer, 2k, Raptor)',
    days: 1,
    owner: 'B',
    sequenceDay: 7,
    isNextTrailerParallel: true,
  },
];

const TECH_CODES: TechCode[] = ['NG', 'M', 'Z', 'C', 'B'];

/**
 * Ensures each technician branch has its earliest incomplete task marked `in_progress`
 * so once a job is marked done, the technician automatically advances to the next job in sequence (1 -> 7).
 */
export function normalizeBranchProgression(tasks: FabricationTask[]): FabricationTask[] {
  const nextActiveIdByTech = new Map<TechCode, string>();

  for (const code of TECH_CODES) {
    const branchTasks = tasks
      .filter((t) => t.owner === code && t.status !== 'done')
      .sort((a, b) => a.sequenceDay - b.sequenceDay);

    if (branchTasks.length > 0) {
      const existingInProgress = branchTasks.find((t) => t.status === 'in_progress');
      nextActiveIdByTech.set(code, (existingInProgress ?? branchTasks[0]).id);
    }
  }

  return tasks.map((task) => {
    if (task.status === 'done') return task;
    const isActive = nextActiveIdByTech.get(task.owner) === task.id;
    return {
      ...task,
      status: isActive ? 'in_progress' : 'pending',
    };
  });
}

/**
 * Creates a fresh build's fabrication tree from the master chart,
 * optionally pre-completing jobs strictly before `completedUpToDay` (for seeded demo units).
 */
export function createBuildFabricationTasks(
  buildId: string,
  completedUpToDay = 0
): FabricationTask[] {
  const nowIso = new Date().toISOString();
  const raw: FabricationTask[] = MASTER_FABRICATION_CHART.map((tpl) => {
    const isDone = completedUpToDay > 0 && tpl.sequenceDay <= completedUpToDay;
    return {
      id: `${buildId}-${tpl.templateId}`,
      templateId: tpl.templateId,
      title: tpl.title,
      days: tpl.days,
      owner: tpl.owner,
      collaborators: tpl.collaborators,
      sequenceDay: tpl.sequenceDay,
      sequenceEndDay: tpl.sequenceEndDay,
      isNextTrailerParallel: tpl.isNextTrailerParallel,
      status: isDone ? 'done' : 'pending',
      completedAt: isDone ? nowIso : undefined,
    };
  });

  return normalizeBranchProgression(raw);
}
