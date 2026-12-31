/* ==========================================================================
   POLE FLOW QUEST — Hypermobile Pole & Conditioning Database
   Synthesized from Tammy's CKC Pole Guide, 7-Category Syllabus & Strategies
   ========================================================================== */

window.PFQ_DATA = (function () {
  const MODES = {
    static: {
      id: 'static',
      label: 'Static Pole',
      icon: '🏛️',
      desc: 'Best for closed-chain strength, grip grading, clean shapes & controlled conditioning.'
    },
    spin: {
      id: 'spin',
      label: 'Spinning Pole',
      icon: '🌀',
      desc: 'Adds graceful momentum — keep top elbow softly bent and pack the shoulder blade down!'
    },
    floor: {
      id: 'floor',
      label: 'Base & Low Flow',
      icon: '🌊',
      desc: 'Feet or knees stay grounded near the pole base — highest artistry, lowest joint load.'
    }
  };

  const PILLARS = {
    ckc: {
      id: 'ckc',
      name: 'Closed-Chain Base',
      icon: '⚓',
      color: '#477A65',
      weeklyTarget: 2,
      desc: 'Feet-on-floor pole squats, lean-back rows, incline push-ups & bridges.'
    },
    proprioception: {
      id: 'proprioception',
      name: 'Grip & Sense',
      icon: '🧭',
      color: '#5C6F9E',
      weeklyTarget: 2,
      desc: 'Grip-pressure grading (100/50/25%), fading-touch balance, slow walks & body waves.'
    },
    low_flow: {
      id: 'low_flow',
      name: 'Low Flow',
      icon: '🌊',
      color: '#9C4866',
      weeklyTarget: 2,
      desc: 'Expressive floorwork and pole-base transitions with minimal shoulder traction.'
    },
    conditioning: {
      id: 'conditioning',
      name: 'Pole Armor',
      icon: '🛡️',
      color: '#B57B3E',
      weeklyTarget: 2,
      desc: 'Scapular packing, bent-arm active hangs, pole-sit squeezes & slow controlled negatives.'
    },
    holds_spins: {
      id: 'holds_spins',
      name: 'Holds & Spins',
      icon: '✨',
      color: '#7B5A8E',
      weeklyTarget: 1,
      desc: 'Shoulder-friendly skin-contact holds, active flexy shapes & controlled spins.'
    }
  };

  const JOINTS = [
    { id: 'shoulder', label: 'Shoulders', icon: '🦴', note: 'Skips hanging/rotational shoulder loads; favors floor, bridges & leg holds' },
    { id: 'wrist', label: 'Wrists', icon: '✋', note: 'Skips flat-palm floorwork & heavy push-ups; favors upright grips & forearms' },
    { id: 'elbow', label: 'Elbows', icon: '💪', note: 'Skips heavy pulling, hangs & split grips; favors low-flow & leg work' },
    { id: 'knee', label: 'Knees', icon: '🦵', note: 'Skips knee slides, crawls & deep squats; favors standing grip/upper & bridges' },
    { id: 'hamstring', label: 'Hamstrings / Splits', icon: '🩰', note: 'Guards front-split pole moves (top hamstring injury risk in pole dancers)' }
  ];

  const CORE_CUES = [
    '1. Soft elbows — keep a micro-bend under body weight so hypermobile elbows never lock.',
    '2. Set the shoulder BEFORE loading — draw the shoulder blade down & back first.',
    '3. Transfer weight slowly (~2 seconds) instead of dropping into a hold or spin.',
    '4. The 2-Inch Lift Test — if you can’t lift 2 inches out of a flexy shape with muscle, you’re hanging on ligaments.'
  ];

  const PROPRIOCEPTION_TIP =
    'Before moving into a rotation, go the opposite way first (for example, gently internally rotate the shoulder before externally rotating it).';

  /* ------------------------------------------------------------------------
     PLAYABLE POLE DRILLS & CONDITIONING CARDS (For Quest Deck + Live Pacer)
     ------------------------------------------------------------------------ */
  const DRILLS = [
    // --- CLOSED-CHAIN BASE (FEET ON FLOOR) ---
    {
      id: 'pole_lean_back_row',
      name: 'Pole Lean-Back Row',
      pillar: 'ckc',
      modes: ['static', 'spin'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['elbow'],
      sets: 3,
      reps: 8,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Pull chest to pole', 'Pack blades', '3s slow lean'] },
      cues: 'Feet planted at pole base, hands stacked or side-by-side with bent elbows. Set shoulders down & back, lean back smoothly, then draw chest to pole. Never let elbows lock at the bottom!',
      breathCue: 'Exhale drawing chest forward; inhale controlling the 3-second lean-back.',
      safetyNote: 'Closed-chain pulling (works like a TRX row) — strengthens lats without tractioning the shoulder capsule.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_assisted_squat',
      name: 'Pole-Assisted Mid-Range Squat',
      pillar: 'ckc',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['knee'],
      sets: 2,
      reps: 10,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 1, down: 3, labels: ['Stand soft-knee', 'Check alignment', '3s sit back'] },
      cues: 'Hold pole at chest height with soft elbows and set shoulders. Sit back with smooth knee tracking and stand up stopping 10° shy of knee lockout.',
      breathCue: 'Inhale into back ribs on descent; exhale driving whole foot down to rise.',
      safetyNote: 'The fixed pole lets you dial in exact depth and knee alignment effortlessly.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_incline_pushup',
      name: 'Incline Pole Push-Up / Scap Press',
      pillar: 'ckc',
      modes: ['static'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['shoulder', 'elbow', 'wrist'],
      sets: 3,
      reps: 8,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 1, down: 3, labels: ['Press + protract', 'Soft elbows', '3s lower'] },
      cues: 'Hands on pole at chest height, walk feet back slightly. Transfer weight slowly over 2 seconds, stop before locking elbows at top, and glide shoulder blades gently forward.',
      breathCue: 'Exhale pressing away from the pole to activate serratus anterior.',
      safetyNote: 'Raise hands higher on the pole for easier load; lower hands only when shoulders feel rock solid.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_bridge',
      name: 'Pole Glute Bridge',
      pillar: 'ckc',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 3,
      reps: 10,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Press feet in', 'Hold level', '3s roll down'] },
      cues: 'Lie on your back with feet planted on the pole around knee height. Press steadily into the pole and lift hips cleanly without flaring ribs or overarching low back.',
      breathCue: 'Exhale lifting from pelvic floor; slow inhale rolling down vertebra by vertebra.',
      safetyNote: '100% floor-based closed-chain glute & hamstring armor — zero shoulder or low-BP stress!',
      source: 'CKC Guide'
    },
    {
      id: 'pole_isometric_press_pull',
      name: 'Isometric Pole Push-Pull Co-Contraction',
      pillar: 'ckc',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      holdSec: 15,
      perSide: true,
      pacerMode: 'hold',
      cues: 'Stand beside pole with top hand gently pulling and bottom hand gently pushing (soft elbows!). Hold steady 50–70% tension so lats, serratus, and spiral core lock in together.',
      breathCue: 'Keep 360° lateral rib breath flowing—never hold your breath during isometric pushes.',
      safetyNote: 'Zero joint shear; trains the exact push-pull split-grip mechanics safely with feet on the floor.',
      source: 'Flexible Workout Strategies'
    },

    // --- GRIP & PROPRIOCEPTION ---
    {
      id: 'pole_grip_pressure',
      name: 'Grip-Pressure Grading (100 / 50 / 25%)',
      pillar: 'proprioception',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      reps: 3,
      perSide: true,
      pacerMode: 'grip',
      tempo: { high: 4, mid: 4, low: 4, labels: ['100% Strong Grip', '50% Cruise Grip', '25% Feather Touch'] },
      cues: 'Standing tall, pack shoulder blade down & back, soft elbow. Cycle cleanly from 100% squeeze → 50% steady hold → 25% light touch without shrugging your shoulder.',
      breathCue: 'Keep breath completely smooth even during the 100% squeeze.',
      safetyNote: 'Teaches your nervous system to grade grip effort instead of death-clamping or passively hanging.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_fading_touch',
      name: 'Fading-Touch Single-Leg Balance',
      pillar: 'proprioception',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      holdSec: 30,
      perSide: true,
      pacerMode: 'hold',
      cues: 'Stand on one soft knee with inside hand on pole. Lighten touch gradually: full hand → two fingers → one fingertip → hover 1 inch off pole without locking standing knee.',
      breathCue: 'Long calm exhales; root through big toe, pinky toe, and heel.',
      safetyNote: 'Builds ankle & hip proprioception for pirouettes, relevés, and spin exits.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_walks_slow',
      name: 'Slow Pole Walks & Relevé Control',
      pillar: 'proprioception',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      holdSec: 45,
      perSide: true,
      pacerMode: 'flow',
      cues: 'Inside hand high-ish with soft elbow and packed shoulder. Walk slowly on the balls of the feet, transferring weight smoothly over 2 seconds per step. Try reversing direction or adding relevé.',
      breathCue: 'Fluid, musical breath routing inside lat diagonally down into outside hip.',
      safetyNote: 'Best "Gateway Toy" warm-up to wake up connection with zero pressure.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_standing_waves',
      name: 'Pole-Guided Standing Body Waves',
      pillar: 'proprioception',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      reps: 6,
      pacerMode: 'tempo',
      tempo: { up: 3, hold: 1, down: 3, labels: ['Articulate up', 'Hold center', 'Roll down'] },
      cues: 'Back or front to the pole. Move segment by segment through chest, ribs, and pelvis—keep the wave small and muscularly owned rather than dropping into passive lower-back end range.',
      breathCue: 'Exhale gently as pelvis tucks and rolls through center.',
      safetyNote: 'Teaches segmental spinal proprioception for smooth, safe low flow.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_half_speed_choreo',
      name: 'Half-Speed Floor Combo (+ Eyes-Closed Moment)',
      pillar: 'proprioception',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      holdSec: 60,
      pacerMode: 'flow',
      cues: 'Run a short 3-move floor-based combo at HALF speed. For stationary shapes that don’t travel, try closing your eyes for 3 seconds to sense joint angles purely from inside.',
      breathCue: 'Stay slow enough that your breath never gets hurried.',
      safetyNote: 'Strips away momentum so muscles—not lax ligaments—guide every transition.',
      source: 'CKC Guide'
    },
    {
      id: 'pole_opposite_rotation_prep',
      name: 'Opposite-Rotation Shoulder Prep',
      pillar: 'proprioception',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 2,
      reps: 6,
      perSide: true,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 1, down: 3, labels: ['Cue opposite way', 'Pause neutral', 'Rotate smoothly'] },
      cues: 'Light hand on pole, soft elbow. Before rotating your shoulder into external rotation for a grip or spin entry, gently cue a tiny internal rotation first—then smoothly spiral into your target position.',
      breathCue: 'Easy 360° rib breath; notice the humeral head seating cleanly into the socket.',
      safetyNote: 'Directly applies the hypermobile pole proprioception principle before loaded grips.',
      source: 'Pole Moves Guide'
    },

    // --- LOW FLOW & FLOORWORK ---
    {
      id: 'lf_waves_rolls',
      name: 'Base Body Waves, Hip & Shoulder Rolls',
      pillar: 'low_flow',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['knee'],
      sets: 2,
      holdSec: 60,
      pacerMode: 'flow',
      cues: 'Wear kneepads! Flow smoothly between seated/kneeling hip rolls, shoulder rolls, and gentle body waves at the pole base. Press through knuckles if hands touch the floor.',
      breathCue: 'Match breath texture to your music; prioritize fluid effort over extreme range.',
      safetyNote: 'Low flow lets hypermobile dancers shine with the lowest joint load.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'lf_crawls_pirouettes',
      name: 'Pole Crawls, Pirouette Walks & Sit-to-Kneel',
      pillar: 'low_flow',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate'],
      jointLoad: ['wrist', 'knee'],
      sets: 2,
      holdSec: 60,
      pacerMode: 'flow',
      cues: 'Spread fingers and press through knuckles (or use fists/forearms) during crawls so wrists never sag. Keep standing knee softly unlocked in pirouette walks.',
      breathCue: 'Exhale through transitions to keep your core cylinder connected.',
      safetyNote: 'Keep neck neutral—skip chin/chest stands unless a hypermobility-aware coach is spotting.',
      source: 'Pole Moves Guide / CKC Guide'
    },
    {
      id: 'lf_floor_fan_kicks',
      name: 'Controlled Floor Fan Kicks & Pinwheel Sweeps',
      pillar: 'low_flow',
      modes: ['static', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['wrist'],
      sets: 2,
      reps: 6,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 1, down: 3, labels: ['Sweep from core', 'Control arc', '3s soft land'] },
      cues: 'Support on forearms or softly bent arms with shoulders packed away from ears. Sweep legs cleanly through your active hip range without sinking into your lower back.',
      breathCue: 'Exhale lifting legs from deep core and pelvic floor—never "suck belly in."',
      safetyNote: 'Hips are your asset! Keep arms active rather than dumping weight into shoulders.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'lf_pole_sit_lower',
      name: 'Pole Sit Lowered Slowly to Floor',
      pillar: 'low_flow',
      modes: ['static', 'spin'],
      levels: ['intermediate', 'advanced'],
      jointLoad: ['shoulder'],
      sets: 2,
      reps: 4,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 4, labels: ['Active pole sit', 'Squeeze inner thighs', '4s slow glide'] },
      cues: 'Set shoulders down & back, squeeze shins/thighs actively against the pole, and lower to the floor over 4 controlled seconds instead of sliding passively.',
      breathCue: 'Steady exhale on the 4-second descent to engage transverse abs and adductors.',
      safetyNote: 'Skin contact shares load away from your shoulders while building eccentric control.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'lf_sliding_split_active',
      name: 'Active-Range Sliding Split Entry',
      pillar: 'low_flow',
      modes: ['static', 'floor'],
      levels: ['intermediate', 'advanced'],
      jointLoad: ['hamstring', 'knee'],
      sets: 2,
      reps: 4,
      perSide: true,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Hover 2" above end', 'Active squeeze', 'Draw legs in'] },
      cues: 'Stop 2 inches shy of passive floor rest! Test it: you should be able to lift smoothly out of the split using your muscles alone. Keep knees softly aligned.',
      breathCue: 'Exhale engaging glutes and hamstrings to own the shape.',
      safetyNote: 'Remember: every hamstring injury in the 12-month pole cohort came from front-split positions—always keep it active!',
      source: 'Pole Moves Guide'
    },

    // --- POLE CONDITIONING (JOINT ARMOR) ---
    {
      id: 'cond_scap_engagement',
      name: 'Standing / Kneeling Pole Scapular Packing',
      pillar: 'conditioning',
      modes: ['static', 'spin', 'floor'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 3,
      reps: 8,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Pack blades down', 'Hold socket', 'Slow glide up'] },
      cues: 'Feet or knees grounded, hands gripping pole overhead with soft elbows. Without bending elbows further, draw shoulder blades smoothly down and back into your back pockets.',
      breathCue: 'Exhale as lats engage down; keep ribs stacked over pelvis (no flaring!).',
      safetyNote: 'The #1 foundational armor drill before attempting spins, climbs, or hangs.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'cond_bent_arm_active_hang',
      name: 'Short Bent-Arm Active Hang (Feet Hover)',
      pillar: 'conditioning',
      modes: ['static'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['shoulder', 'elbow'],
      sets: 2,
      holdSec: 8,
      pacerMode: 'hold',
      cues: 'Start with bent elbows and shoulder blades ALREADY packed down & back. Shift weight smoothly over 2 seconds to hover feet 1 inch off floor for 5–8 seconds, then step down softly. Never dead-hang!',
      breathCue: 'Exhale upward from pelvic floor before lifting feet.',
      safetyNote: 'Keep holds short! Stop the instant shoulder blades begin creeping toward your ears.',
      source: 'Pole Moves Guide / CKC Guide'
    },
    {
      id: 'cond_pole_sit_squeeze',
      name: 'Active Pole-Sit Isometric Squeezes',
      pillar: 'conditioning',
      modes: ['static', 'spin'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: [],
      sets: 3,
      holdSec: 15,
      pacerMode: 'hold',
      cues: 'Climb or step into a low pole sit. Squeeze inner thighs actively into the pole, tilt hips cleanly, and lighten your hand grip to check that skin contact & muscle hold you—not passive hanging.',
      breathCue: '360° rib breathing; gently lift pelvic floor as thighs squeeze.',
      safetyNote: 'Leg & contact holds take load OFF hypermobile shoulders.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'cond_active_flex_lifts',
      name: 'Pole-Supported Active Flexibility Leg Lifts',
      pillar: 'conditioning',
      modes: ['static', 'floor'],
      levels: ['intermediate', 'advanced'],
      jointLoad: ['hamstring'],
      sets: 2,
      reps: 6,
      perSide: true,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Lift with muscle', 'Hold end range', '3s slow lower'] },
      cues: 'Stand beside pole (soft standing knee!) or seated at pole base. Lift working leg slowly into attitude, front, or side extension using hip strength alone—zero momentum kicking.',
      breathCue: 'Exhale on the lift while keeping torso tall and stacked.',
      safetyNote: 'Builds the active muscular control needed for Cupid, Jade, and Attitude shapes.',
      source: 'Pole Moves Guide'
    },
    {
      id: 'cond_invert_negatives',
      name: 'Slow Controlled Invert Negative Prep',
      pillar: 'conditioning',
      modes: ['static'],
      levels: ['advanced'],
      jointLoad: ['shoulder', 'elbow'],
      sets: 2,
      reps: 3,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 4, labels: ['Tuck with blades set', 'Pause control', '4s slow lower'] },
      cues: 'Only once closed-chain base feels rock solid! Keep elbows bent and shoulder blades drawn down and in. Never drop passively into shoulders; lower feet to floor over 4 quiet seconds.',
      breathCue: 'Exhale deeply through the entire controlled lowering phase.',
      safetyNote: 'Extra Caution zone — ideally checked with a hypermobility-aware coach or physio.',
      source: 'Pole Moves Guide / CKC Guide'
    },

    // --- CONTACT HOLDS & SPINS ---
    {
      id: 'hs_basic_climb_soft',
      name: 'Soft-Elbow Controlled Climb (1–2 Climbs)',
      pillar: 'holds_spins',
      modes: ['static', 'spin'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['shoulder', 'knee'],
      sets: 2,
      reps: 2,
      pacerMode: 'tempo',
      tempo: { up: 2, hold: 2, down: 3, labels: ['Drive through legs', 'Soft elbows!', 'Slow slide down'] },
      cues: 'Let shin/knee contact and leg drive do the lifting! Keep elbows slightly bent and shoulders packed down—never lock elbows straight while reaching up or descending.',
      breathCue: 'Exhale as legs press you up; stay calm and unhurried on the way down.',
      safetyNote: 'Watch out for locked elbows on climbs (flagged in Section 6!).',
      source: 'Pole Moves Guide'
    },
    {
      id: 'hs_bent_arm_spin',
      name: 'Two-Handed Bent-Elbow Spin (Fireman / Front Hook)',
      pillar: 'holds_spins',
      modes: ['static', 'spin'],
      levels: ['beginner', 'intermediate'],
      jointLoad: ['shoulder', 'elbow'],
      sets: 2,
      reps: 3,
      perSide: true,
      pacerMode: 'flow',
      cues: 'Use opposite-rotation shoulder prep first! Keep a clear bend in your top arm, draw shoulder blade down before stepping off, and keep spins short and controlled.',
      breathCue: 'Exhale into the step-off so core catches momentum instead of the shoulder capsule.',
      safetyNote: 'Spins pull on the shoulder—bent-elbow two-handed entries protect lax capsules.',
      source: 'Pole Moves Guide / CKC Guide'
    },
    {
      id: 'hs_leg_hang_practice',
      name: 'Skin-Contact Leg Holds (Knee Hold / Gemini / Scorpio)',
      pillar: 'holds_spins',
      modes: ['static', 'spin'],
      levels: ['intermediate', 'advanced'],
      jointLoad: ['knee'],
      sets: 2,
      holdSec: 20,
      perSide: true,
      pacerMode: 'hold',
      cues: 'Prioritize secure skin contact and muscular engagement around the knee/hip pocket. Keep non-hooked knees slightly soft rather than snapping into hyperextension.',
      breathCue: 'Steady breath while confirming grip is solid before lightening hand touch.',
      safetyNote: 'Skin-contact leg holds are a hypermobile dancer’s best friends—they take pressure off loose shoulders!',
      source: 'Pole Moves Guide'
    },
    {
      id: 'hs_attitude_active_shape',
      name: 'Active Attitude / Pole-Supported Flexy Shape',
      pillar: 'holds_spins',
      modes: ['static', 'spin'],
      levels: ['beginner', 'intermediate', 'advanced'],
      jointLoad: ['hamstring'],
      sets: 2,
      holdSec: 15,
      perSide: true,
      pacerMode: 'hold',
      cues: 'Enter slowly over 2 seconds, pack shoulder down, keep soft elbows, and squeeze into the shape with glutes & core. Perform the 2-Inch Lift Test to ensure muscle owns the shape!',
      breathCue: 'Smooth 360° rib breath—do not collapse into your low back.',
      safetyNote: 'Turns hypermobile range into an aesthetic superpower safely.',
      source: 'Pole Moves Guide'
    }
  ];

  /* ------------------------------------------------------------------------
     1-TAP POLE MENUS
     ------------------------------------------------------------------------ */
  const QUICK_MENUS = [
    {
      id: 'gateway_toy',
      title: '5-Min Gateway Toy',
      subtitle: 'Zero pressure! Walk into the room just to play with walks, grip grading & slow flow.',
      duration: '5 min',
      mode: 'floor',
      tag: 'Low Friction',
      icon: '⚡',
      drillIds: ['pole_walks_slow', 'pole_grip_pressure', 'lf_waves_rolls']
    },
    {
      id: 'ckc_feet_on_floor',
      title: 'Feet-on-Floor CKC Base',
      subtitle: 'Safest strength foundation — zero hanging, pure closed-chain joint stability.',
      duration: '12 min',
      mode: 'static',
      tag: 'Safest Base',
      icon: '⚓',
      drillIds: ['pole_assisted_squat', 'pole_lean_back_row', 'pole_incline_pushup', 'pole_bridge']
    },
    {
      id: 'grip_proprio_lab',
      title: 'Grip & Proprioception Lab',
      subtitle: 'Calibrate 100/50/25% grip, fading-touch balance, body waves & half-speed control.',
      duration: '10 min',
      mode: 'static',
      tag: 'Joint Sense',
      icon: '🧭',
      drillIds: ['pole_opposite_rotation_prep', 'pole_grip_pressure', 'pole_fading_touch', 'pole_standing_waves']
    },
    {
      id: 'low_flow_artistry',
      title: 'Low-Flow & Floorwork Session',
      subtitle: 'Expressive artistry near the pole base with the lowest possible shoulder load.',
      duration: '10 min',
      mode: 'floor',
      tag: 'Low Joint Load',
      icon: '🌊',
      drillIds: ['pole_walks_slow', 'lf_waves_rolls', 'lf_floor_fan_kicks', 'pole_half_speed_choreo']
    },
    {
      id: 'shoulder_armor_pole',
      title: 'Shoulder Armor Pole Conditioning',
      subtitle: 'Earn spins & climbs safely: scapular packing, rows, push-pull isometrics & pole sits.',
      duration: '12 min',
      mode: 'static',
      tag: 'Armor Builder',
      icon: '🛡️',
      drillIds: ['cond_scap_engagement', 'pole_isometric_press_pull', 'pole_lean_back_row', 'cond_pole_sit_squeeze']
    },
    {
      id: 'spin_entry_prep',
      title: 'Controlled Spin & Contact Session',
      subtitle: 'Opposite-rotation prep, soft-elbow bent-arm spins & shoulder-friendly pole sits.',
      duration: '12 min',
      mode: 'spin',
      tag: 'Spin Control',
      icon: '🌀',
      drillIds: ['pole_opposite_rotation_prep', 'pole_walks_slow', 'hs_bent_arm_spin', 'cond_pole_sit_squeeze']
    }
  ];

  /* ------------------------------------------------------------------------
     COMPLETE 7-CATEGORY × 3-LEVEL SYLLABUS (For Combo Spinner & Codex)
     ------------------------------------------------------------------------ */
  const SYLLABUS = [
    {
      id: 'low_flow',
      name: '1. Low Flow',
      icon: '🌊',
      subtitle: 'Floorwork and moves near the base of the pole — highest artistry, lowest joint load.',
      safetyLevel: 'green',
      safetyBadge: 'Best Starting Zone',
      hypermobilityNote:
        'Wrists: Spread fingers and press through knuckles so wrists do not sag. Knees: Wear kneepads and avoid sitting into locked knees. Neck: Skip chin/chest stands unless a hypermobility-aware coach spots you.',
      levels: {
        beginner: [
          'Body waves',
          'Hip and shoulder rolls',
          'Knee slides (with kneepads)',
          'Pole crawls',
          'Floor fan kicks',
          'Pirouette walks around the pole',
          'Sit-to-kneel transitions'
        ],
        intermediate: [
          'Sliding splits (fan kick into split)',
          'Back rolls / shoulder rolls',
          'Pinwheel leg sweeps',
          'Pole sit (shins on pole) lowered to floor',
          'Slow drop from push-up into split',
          'Low body rolls up the pole'
        ],
        advanced: [
          'Shoulder stands & elbow stands at pole base',
          'Low handstands against the pole',
          'Floor contortion transitions (chest roll to split)',
          'Flows linking a low invert to the floor'
        ]
      }
    },
    {
      id: 'leg_holds',
      name: '4. Leg & Contact Holds',
      icon: '🦵',
      subtitle: 'Skin contact spreads load away from shoulders — a hypermobile dancer’s best friends!',
      safetyLevel: 'green',
      safetyBadge: 'Shoulder-Friendly',
      hypermobilityNote:
        'These holds are your friends because skin contact shares the load. In Brass Monkey and cross-ankle release, keep knees slightly bent instead of resting in hyperextension.',
      levels: {
        beginner: ['Pole sit (active squeeze)', 'Basic climbs (soft elbows!)', 'Knee hold'],
        intermediate: ['Outside leg hang', 'Gemini (inside leg hang)', 'Scorpio', 'Cross-knee release'],
        advanced: ['Cross-ankle release (soft knee!)', 'Brass Monkey (soft knee!)', 'Remi sit', 'Hip-hold variations']
      }
    },
    {
      id: 'conditioning',
      name: '7. Pole Conditioning',
      icon: '🛡️',
      subtitle: 'Targeted armor-building drills to earn bigger pole skills safely.',
      safetyLevel: 'green',
      safetyBadge: 'Joint Armor',
      hypermobilityNote:
        'Focus on slow negatives, scapular packing, and active end-range holds. Stop the set before shaking or passive hanging starts.',
      levels: {
        beginner: ['Scapular engagement drills', 'Bent-arm active hangs (short!)', 'Pole-sit squeezes', 'Dead bugs near pole'],
        intermediate: ['Scap pull-ups', 'Active flexibility leg lifts', 'Rear-delt & rhomboid band work', 'Wrist strengthening for floorwork'],
        advanced: ['Slow lowering into inverts (negatives)', 'Active holds at end of range', 'Deadlift negatives with soft elbows']
      }
    },
    {
      id: 'spins',
      name: '2. Spins',
      icon: '🌀',
      subtitle: 'Dynamic momentum work — start two-handed with bent elbows and short holds.',
      safetyLevel: 'amber',
      safetyBadge: 'Bend Top Arm',
      hypermobilityNote:
        'Spinning poles add momentum that shoulders must absorb. Keep a slight bend in your top arm, actively draw the shoulder blade down, and never hang dead-weight from the capsule.',
      levels: {
        beginner: ['Fireman spin (bent elbows)', 'Front hook spin', 'Back hook spin', 'Chair spin (active shoulders)', 'Attitude spin'],
        intermediate: ['Carousel spin', 'Stag spin', 'Cradle spin variations', 'Spinning-pole basics (controlled entry)'],
        advanced: ['Spins entered from inverts or tricks', 'Spinning-pole combos using split grip']
      }
    },
    {
      id: 'flexy_tricks',
      name: '5. Flexy & Contortion Tricks',
      icon: '💎',
      subtitle: 'Where hypermobility shines — provided muscle owns the shape, not ligaments.',
      safetyLevel: 'amber',
      safetyBadge: 'Active Range Only',
      hypermobilityNote:
        'Squeeze into the shape with muscle instead of hanging on ligaments. The Test: if you couldn’t lift 2 inches out of the shape actively, you’re resting on ligaments. Front-split pole positions carry elevated hamstring risk.',
      levels: {
        beginner: ['Splits with pole support (active hip square)', 'Attitude shapes', 'Extended-leg fireman'],
        intermediate: ['Cupid', 'Jade', 'Scorpio extensions'],
        advanced: ['Jade split', 'Allegra', 'Marchenko / Rainbow Marchenko', 'Superman split', 'Bow & Arrow / Russian split']
      }
    },
    {
      id: 'grips',
      name: '3. Hand & Arm Grips',
      icon: '🤝',
      subtitle: 'Grip progression — higher levels demand serious rotational shoulder control.',
      safetyLevel: 'amber',
      safetyBadge: 'Soft Elbows Always',
      hypermobilityNote:
        'Never lock your elbows. Higher-level grips rely heavily on internal/external shoulder rotation where loose shoulders tend to slip out of place.',
      levels: {
        beginner: ['Standard two-hand grip', 'Cup grip for spins (slightly bent elbows)'],
        intermediate: ['Split grip (engage bottom shoulder!)', 'Forearm grip', 'Elbow-crook hold'],
        advanced: ['Twisted grip (extra caution)', 'Ayesha grips: cup, elbow, forearm (extra caution)', 'Flag grip (extra caution)']
      }
    },
    {
      id: 'caution',
      name: '6. Use Extra Caution',
      icon: '⚠️',
      subtitle: 'Not "never" moves — earn these with closed-chain strength, active control & a coach.',
      safetyLevel: 'red',
      safetyBadge: 'Earn First',
      hypermobilityNote:
        'In a 12-month cohort study of 66 pole dancers (Nicholas et al. 2022), shoulders were the #1 injured site (especially loaded internal rotation) and every hamstring injury came from front-split moves. Build the CKC base first!',
      levels: {
        beginner: ['Watch out: locked elbows on climbs', 'Watch out: wrists sagging in floorwork', 'Watch out: sitting in hyperextended knees'],
        intermediate: ['First inverts — never hang passively; keep shoulder blades drawn down and in'],
        advanced: ['Shoulder mount', 'Handsprings / Ayesha with twisted or elbow grip', 'Iron X & Flags', 'Deadlifts with locked joints']
      }
    }
  ];

  const RANKS = [
    { level: 1, minXp: 0, title: 'Base Explorer', icon: '🌱' },
    { level: 2, minXp: 120, title: 'Grip Calibrator', icon: '🧭' },
    { level: 3, minXp: 280, title: 'Soft-Elbow Guardian', icon: '🛡️' },
    { level: 4, minXp: 500, title: 'Low-Flow Weaver', icon: '🌊' },
    { level: 5, minXp: 800, title: 'Active Range Alchemist', icon: '💎' },
    { level: 6, minXp: 1200, title: 'Tensegrity Pole Artist', icon: '👑' }
  ];

  const BADGES = [
    { id: 'gateway_spark', name: 'Gateway Spark', icon: '⚡', desc: 'Started a low-pressure 5-minute Gateway Toy session.' },
    { id: 'soft_elbow_wise', name: 'Smart Stopper', icon: '🧠', desc: 'Banked a session early before joint fatigue or shaking.' },
    { id: 'ckc_anchor', name: 'Feet-on-Floor Anchor', icon: '⚓', desc: 'Completed a Closed-Chain Base pole session.' },
    { id: 'grip_master', name: '100 / 50 / 25% Tactician', icon: '🧭', desc: 'Completed a Grip & Proprioception drill.' },
    { id: 'low_flow_poet', name: 'Low-Flow Poet', icon: '🌊', desc: 'Completed a Low-Flow & Floorwork session.' },
    { id: 'combo_spinner', name: 'Combo Alchemist', icon: '🎲', desc: 'Spun a custom pole combo and sent it to your deck.' },
    { id: 'earned_first', name: 'Earned With Muscle', icon: '💎', desc: 'Marked 3+ syllabus moves as safely Earned.' },
    { id: 'floor_keeper', name: 'Weekly Floor Keeper', icon: '🏡', desc: 'Hit your guilt-free Weekly Floor over a rolling 7 days.' }
  ];

  return {
    MODES,
    PILLARS,
    JOINTS,
    CORE_CUES,
    PROPRIOCEPTION_TIP,
    DRILLS,
    QUICK_MENUS,
    SYLLABUS,
    RANKS,
    BADGES
  };
})();
