/* Elite Strength - programme data (converted from Elite_Strength_App.xlsx) */
(function (g) {
  var D = {};
  D.start = "2026-12-14";
  D.totalWeeks = 316;
  D.deloadFactor = 0.9;

  /* exercise library: one row per code */
  D.libKeys = ["code","day","order","name","cls","equip","focus","transfer","cues","rest","start","step","cap","trig","upTo","vid","bwName","bwSets","bwMin","bwMax","bwReps","bwHarder","bwVid"];
  D.libRows = [
["A1","D",2,"Dumbbell Squat Jumps","PLY","Dumbbells (5-40 lb each hand)","Vertical jump & lower-body rate of force development","Explosive first-step, bowling run-up drive, batting base power.","DBs at sides; quarter-squat dip, explode up through full ankle extension; land soft on mid-foot, reset between reps.","SUPERSET - straight to the next move",15,5,40,35,"Barbell-free upgrade: Depth Drop to Max Jump, then Single-Leg Box Jump","bK-sGEBJunY","Explosive Squat Jumps (bodyweight)",4,6,8,"6-8","Harder: Tuck Jumps -> Single-Leg Jump -> Broad Jump Stick","8Sl9h44XNJA"],
["A2","A",1,"Barbell Back Squat (High Bar)","MAIN","Barbell + plates","Lower-body strength & tendon stiffness","Leg drive for bowling delivery stride and stable batting base.","Brace core, 2 s controlled descent to parallel, drive floor away, knees track toes. No rack? Clean the bar to your shoulders and use Front Squat grip.","Rest 120 s",65,5,600,270,"Upgrade: Pause Back Squat (2 s) -> Front Squat","Gi9XXhJ-BOs","Box Pistol Squat (assisted)",3,5,8,"5-8","Harder: Full Pistol Squat -> 3 s eccentric pistol -> Jumping Pistol","hHxm3VbuS-w"],
["A3","A",2,"Dumbbell Bulgarian Split Squat","MAIN","Dumbbells + sturdy chair/step","Single-leg strength & front-leg braking","Front-foot plant in fast bowling and the batting stride.","Rear foot on a bench or chair; vertical shin; slight forward lean; drive through the front heel. Weight = each hand.","SUPERSET - straight to the next move",20,5,75,60,"Upgrade: 3 s eccentric + 2 s bottom pause, then Pistol Squat","JXhNbz4QCMU","Bodyweight Bulgarian Split Squat (3 s eccentric)",3,8,12,"8-12","Harder: add 2 s pause -> Jumping Bulgarian Split Squat","oGTVhFgRnes"],
["A4","A",3,"Vertical Pull Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Lats, scapular strength & pulling power","Draws the bowling arm down and through; builds a strong, resilient shoulder girdle.","Start from a full dead hang, depress the shoulders first, pull chest to bar, 2 s controlled lowering.","SUPERSET - rest 75 s, then repeat",0,0,0,0,"Auto: next rung","a8HMbS_wDK4","Doorframe Towel Row / Table Inverted Row",4,8,12,"8-12","Harder: feet elevated -> single-arm towel row","6NTruShwwKk"],
["A5","A",4,"Seated Dumbbell Wrist Curl (Flexion)","WRIST","Dumbbell + bench/chair","Wrist flexor strength","Crisp ball release, whip through the bowling release, bat-grip endurance.","Forearms flat on thighs, wrists past knees; let the DB roll to fingertips, curl up fully, 2 s lowering. Stop the set if pain sharpens.","SUPERSET - straight to the next move",10,5,60,40,"Upgrade: towel-wrapped thick-grip DB wrist curls, 4 s lowering","kEXbp67nJDc","Fingertip Push-Up Hold (finger & wrist flexors) (log seconds)",3,20,40,"20-40","Harder: Fingertip Push-Ups -> Fingertip Plank with feet elevated","syQNTavL73I"],
["A6","A",5,"Seated Dumbbell Reverse Wrist Curl (Extension)","WRIST","Dumbbell + bench/chair","Wrist extensor balance (tennis-elbow shield)","Stabilises the wrist at bat contact and during overhead pressing.","Palms down on thighs, lower knuckles slowly, lift to full extension; keep forearm still. Use lighter weight than flexion.","SUPERSET - straight to the next move",5,5,40,25,"Upgrade: 4 s eccentric reverse curls, then standing offset-bar extension","GVz_au4X24M","Quadruped Back-of-Hand Wrist Extension Rocks",3,12,15,"12-15","Harder: slow 4 s rocks -> supported back-of-hand plank hold","aXRX1Cq4UeM"],
["A7","A",6,"Side-Lying Dumbbell External Rotation","CUFF","Dumbbell + floor","Rotator cuff decelerators (infraspinatus & teres minor)","Braking the bowling arm after release; protects the shoulder in the follow-through.","Elbow pinned to ribs with a towel roll, forearm across the belly, rotate out slowly, 2 s squeeze, 3 s down. Light and strict.","SUPERSET - rest 45 s, then repeat",5,5,25,15,"Upgrade: standing 90/90 DB external rotation, then Cuban press","3XLT7kpMzcM","Prone Floor 90/90 External Rotation Lift",3,10,15,"10-15","Harder: 3 s hold at the top -> add slow tempo","JitydR8EH8w"],
["A8","A (odd wks)",7,"Hang & Grip Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Grip, shoulder decompression & wrist-forearm endurance","Bulletproof grip and shoulder capsule health for long bowling spells and bat control.","Full-grip hang, ribs down, shoulders packed (not shrugged). Time on log = seconds per set.","Rest 45 s",0,0,0,0,"Auto: next rung","g0I7Jv3oqKw","Doorframe Towel Dead Hang (seconds)",3,20,40,"20-40","Harder: single-arm towel hang -> thicker towel","l21gD67ldW4"],
["A9","D",1,"Vertical & Spike-Jump Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Volleyball spike take-off & vertical power","Approach jump height for spiking and blocking; elastic ankles for run-ups and fielding.","Land softly on mid-foot with knees tracking toes; reset between reps; low sturdy step only (12-18 in). Stop when height drops.","Rest 75 s",0,0,0,0,"Auto: next rung","sLvArswhYMQ","Pogo Hops / Ankle Hops (reps)",4,15,20,"15-20","Harder: Countermovement Jump -> Approach Jump","c2LBofIzUqs"],
["I1","D",6,"Lower-Body Isometric Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Tendon stiffness & isometric leg strength","Stiff, resilient knees and ankles for bowling braking and jump landings; holds build strength with little joint wear.","Hold the position with full-body tension, breathe steadily, stop the set if form collapses. Time is logged in seconds.","Rest 45 s",0,0,0,0,"Auto: next rung","BlEdrvoYCZc","Isometric Squat Hold (bodyweight) (seconds)",3,30,45,"30-45","Harder: add 2 s pulses -> single-leg hold","BNI7V14cNkA"],
["L1","D",4,"Lateral Bound & Skater Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Lateral power, hip stability & deceleration","Side-on stance power for batting, bowling-arm landing stability and quick lateral dives in the field.","Push off the outside edge of the foot, land soft on a bent knee, hold the landing 1 s (stick) before the next rep. Count reps per side.","Rest 60 s",0,0,0,0,"Auto: next rung","4aWHIqcsSdQ","Skater Hops (bodyweight) (reps)",3,8,12,"8-12","Harder: add a 1 s stick on every landing -> continuous bounds","9_jLW6VkU8A"],
["S1","D",5,"Cricket Shuttle & Sprint Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Cardio power, repeat-sprint stamina & leanness","Running between the wickets, fielding sprints and repeat fast-bowling spells.","Run on a flat, safe 22-yard strip (about 20 m). Count each full run as 1 rep. Walk back to recover, rest 60 s between sets. Stop if form or footing slips.","Rest 60 s",0,0,0,0,"Auto: next rung","qkJyEPLCx3g","Burpee Intervals (bodyweight) (reps)",5,6,10,"6-10","Harder: add a tuck jump to every burpee","fZx6nxKMq4E"],
["B1P","B",1,"Barbell Push Press","MAIN","Barbell + plates","Overhead strength linked to hip drive","Links leg drive to arm speed for bowling, spiking-style overhead reach and hitting power.","Bar on front delts, vertical torso, quick shallow dip, drive through the floor and punch the bar to full lockout over the ears.","Rest 120 s",75,5,400,135,"Upgrade: Push Jerk (split catch)","a8HQo8z20Uo","Squat Jump with Overhead Reach (arm drive)",4,6,8,"6-8","Harder: Tuck Jump with Reach -> Single-Leg Reach Jump","3bSbksBXIwI"],
["B1J","B",1,"Barbell Push Jerk","OLY","Barbell + plates","Overhead power & speed under the bar","Fast leg-to-arm force transfer; trains the receiving position for overhead strength.","Dip straight down, drive hard, dip again under the bar, receive with locked elbows, stand tall before dropping the bar.","Rest 120 s",65,5,400,135,"Upgrade: Split Jerk, then Clean & Jerk complexes","p0jSpilunNQ","Squat Jump with Overhead Reach (arm drive)",4,6,8,"6-8","Harder: Tuck Jump with Reach -> Single-Leg Reach Jump","3bSbksBXIwI"],
["B2","B",2,"Vertical Push / Handstand Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Overhead pressing strength & shoulder stability","Strong, stable overhead shoulders for bowling reach and hitting power.","Stack wrists-elbows-shoulders; ribs in; squeeze glutes; head passes through the arms at the bottom. Start your session with wrist activation.","Rest 90 s",0,0,0,0,"Auto: next rung","h5m_DahOz7E","Pike Push-Up (feet elevated)",4,6,10,"6-10","Harder: Wall-Assisted Handstand Push-Up","GoMrYWx6Cy8"],
["B3","D",3,"Upper-Body Plyometric Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Ballistic chest, shoulder & triceps snap","Fast arm extension for hitting, throwing and recovery of stretch-shortening speed.","Rigid plank body; lower fast; explode off the floor; land with soft bent elbows. Stop when height drops.","SUPERSET - rest 75 s, then repeat",0,0,0,0,"Auto: next rung","EYwWCgM198U","Plyometric Clapping Push-Up",3,4,6,"4-6","Harder: Double-Clap Push-Up","EYwWCgM198U"],
["B4","B",3,"Bottoms-Up Kettlebell Overhead Press","CUFF","Kettlebell (10/15/20 lb)","Shoulder centration & grip-wrist stability","Forces reflexive cuff co-contraction; builds an iron wrist for batting and bowling release.","Crush the handle, bell balanced upside-down, pack the shoulder down, press along the ear line. If the bell tips, lighten the weight.","SUPERSET - straight to the next move",10,5,20,20,"Upgrade: Bottoms-Up Overhead Carry, then 40 lb Bottoms-Up Clean to rack","k5PcL_WIx94","Scapular Push-Up Plus (serratus)",3,10,15,"10-15","Harder: feet elevated -> single-arm support scap push-up","LeMk15TN0No"],
["B5","B (odd wks)",6,"Prone Dumbbell Y-T-W Raises","CUFF","Dumbbells + floor (or incline bench)","Lower traps, rhomboids & posterior cuff","Scapular control for the bowling arm path and a healthy overhead position.","Lie face-down or chest-supported; thumbs up; raise into Y, T then W with shoulder blades pinned down and back. Light weight, 1 s squeeze at the top.","Rest 45 s",5,5,25,15,"Upgrade: 3 s hold at the top, then standing Y-raise with bands","egcK49J5Q-Y","Prone Floor Y-T-W Scapular Raises",3,10,12,"10-12","Harder: 3 s hold at top -> straight-arm raises with a 2 s pause","OmgJCA_lzrs"],
["B6","B",4,"Offset Dumbbell Radial Deviation (Hammer Raise)","WRIST","Dumbbell","Radial wrist cocking power","Wrist cock in the bowling load phase and bat-swing wrist hinge.","Hold the DB at one end (hammer grip, other end up). Forearm neutral; raise the DB with a thumb-side hinge only, lower slowly.","SUPERSET - straight to the next move",5,5,30,20,"Upgrade: longer lever (hold the DB at the bottom plate), 4 s eccentric","P9etvUpeZAo","Quadruped Thumb-Side Wrist Rocks (radial deviation)",3,12,15,"12-15","Harder: slow 4 s tempo -> add 3 s hold at end range","https://www.youtube.com/results?search_query=wrist+radial+deviation+exercise+bodyweight"],
["B7","B",5,"Offset Dumbbell Ulnar Deviation","WRIST","Dumbbell","Ulnar wrist impact shield","Shock absorption at bat contact; stabiliser for pinky-side grip.","Hold the DB at the lower end so it points forward; lower the plate downward and raise it with a pinky-side hinge. Keep forearm still.","SUPERSET - rest 45 s, then repeat",5,5,30,20,"Upgrade: heavier lever + 4 s eccentric","Ce3yFOO1Hjk","Quadruped Pinky-Side Wrist Rocks (ulnar deviation)",3,12,15,"12-15","Harder: slow 4 s tempo -> add 3 s hold at end range","w7Eou1HvtKI"],
["B8","A (even wks)",8,"Anterior Core Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Trunk stiffness, ribs-to-pelvis control","Transfers force between hips and shoulders in bowling and batting.","Ribs down, low back flat, breathe behind the brace. Log seconds (or reps for rocks).","Rest 45 s",0,0,0,0,"Auto: next rung","zcfTkd_PG54","Hollow Body Hold (seconds)",3,30,45,"30-45","Harder: Hollow Rocks","0yPin8hSc8o"],
["C1P","C",1,"Barbell Power Clean (from floor)","OLY","Barbell + plates","Full-body triple extension","Explosive hips for run-up drive, hitting power and first-step speed.","Bar over mid-foot, flat back, push the floor away, aggressive hip extension, pull under and catch with elbows high. No hang positions.","Rest 120 s",65,5,400,155,"Upgrade: Clean & Jerk, then Power Clean + Front Squat complex","T6h0NVin3XQ","Broad Jump to Vertical Jump Combo",4,4,5,"4-5","Harder: Single-Leg Bound -> Broad Jump to Box Jump","msf9AbwZ1_s"],
["C1C","C",1,"Barbell Clean & Jerk (from floor)","OLY","Barbell + plates","Total-body power & coordination","The ultimate triple-extension skill for athletic speed and force transfer.","Clean to the rack, reset your breath, dip-drive the jerk, catch with locked elbows, finish standing tall. Treat each rep as a clean set-up.","Rest 120 s",65,5,400,155,"Upgrade: Split Jerk, then Clean + 2 Jerks complexes","P_AF6vkrHk8","Broad Jump to Vertical Jump Combo",4,4,5,"4-5","Harder: Single-Leg Bound -> Broad Jump to Box Jump","msf9AbwZ1_s"],
["C2","C",2,"Barbell Romanian Deadlift (RDL)","MAIN","Barbell + plates","Posterior chain & hamstring braking","Hamstring and glute strength for deceleration and sprint mechanics.","Soft knees, hips back, bar slides down thighs, flat back, stop at mid-shin or when the hamstrings stretch, then squeeze glutes to stand.","SUPERSET - straight to the next move",95,5,600,250,"Upgrade: 3 s eccentric RDL, then Single-Leg RDL","lKLYvNGz6mk","Single-Leg Bodyweight RDL (3 s tempo)",3,8,10,"8-10","Harder: eyes-closed balance -> reaching RDL to a 2 s pause","_N7uhB78AbI"],
["C3","C",4,"Dumbbell Cuban Press","CUFF","Dumbbells","Rotator cuff external-rotation power","Overhead stability for bowling and for the bat follow-through.","Upright row to ear height, rotate forearms up to a 'goalpost', press overhead, reverse the path slowly. Keep ribs down.","SUPERSET - straight to the next move",10,5,40,30,"Upgrade: add a 2 s pause at the goalpost position","Wr0M1ZGFY-k","Wall Angels (wall slide with external rotation)",3,10,12,"10-12","Harder: lift-off from wall at top -> 2 s pause","kLu2mBnhP2w"],
["C4","B (even wks)",7,"Dumbbell Woodchop (high-to-low rotation)","ACC","Dumbbell","Rotational core power & hip-shoulder separation","Direct carry-over to the batting swing and bowling trunk rotation.","Feet wide, DB high on one side, rotate through hips and chest to the opposite knee with arms long; pivot the back foot.","Rest 45 s",15,5,60,45,"Upgrade: split-stance woodchop, then single-arm KB chop","XJPfUbtwAOE","Bodyweight Russian Twist (feet elevated)",3,16,24,"16-24","Harder: V-sit twist -> side-to-side tap with a 2 s pause","n3LTSdAxivY"],
["C5","C",5,"Offset Dumbbell Pronation & Supination","WRIST","Dumbbell","Seam and spin forearm torque","Forearm rotation for off-spin/leg-spin wrist action and bat-face control.","Elbow on thigh, hold the DB at one end, rotate the palm up then down in a smooth arc through the full range, no elbow drift.","SUPERSET - rest 60 s, then repeat",5,5,30,20,"Upgrade: longer lever, 3 s each way","ZeO5DIQbDWQ","Towel Wring Isometric Pronation/Supination",3,10,12,"10-12","Harder: wet towel with 5 s max-effort twists","PuDhgEDhGCs"],
["C6","C (odd wks)",7,"Heavy Dumbbell Farmer's Walk","CARRY","Dumbbells (5-75 lb each hand)","Loaded grip, forearm & trunk density","Grip endurance for long bowling spells and bat control.","Tall chest, packed shoulders, short fast steps, no leaning. Log seconds of work per set. Weight = each hand.","SUPERSET - rest 60 s, then repeat",40,5,75,70,"Upgrade: towel-wrapped thick-grip carries, then single-arm suitcase carries","62v48abT5-Y","Bear Crawl (continuous) (log seconds)",3,30,45,"30-45","Harder: Crab Walk -> Gorilla Walk -> Bear Crawl with pauses","rHDYv63a-VM"],
["C7","C",3,"Dumbbell Single-Leg RDL","ACC","Dumbbells","Single-leg stability & hamstrings","Balance through the bowling front-leg brace and batting weight shift.","Hinge on one leg, long spine, hips square, DB in the hand opposite the standing leg. Pause 1 s at the bottom.","SUPERSET - rest 90 s, then repeat",20,5,75,55,"Upgrade: 3 s eccentric, then Single-Leg RDL to row","w4ykzsjsiD0","Cossack Squat",3,8,10,"8-10","Harder: Cossack Squat with 2 s bottom pause -> Skater Squat","tpczTeSkHz0"],
["C8","C (even wks)",8,"Anti-Rotation / Lateral Core Ladder (auto-upgrades)","LADDER","Bodyweight / bar","Obliques, quadratus lumborum & adductor-hip stability","Resists rotation and side-bend under bowling and batting speed.","Stack hips, long line from head to feet, no sagging. Log seconds per side (reps for reach-throughs).","Rest 45 s",0,0,0,0,"Auto: next rung","0M-erHBl48U","Side Plank (seconds)",3,30,45,"30-45","Harder: Side Plank with Top-Leg Lift","0M-erHBl48U"],
["C9","C (odd wks)",6,"Kettlebell Swing (40 lb KB, then dumbbell)","ACC","Kettlebell 40 lb / dumbbell","Hip-hinge power & aerobic-power endurance","Explosive hips for volleyball take-off, bowling drive and batting rotation; builds stamina without joint pounding.","Hinge, hike the bell back, snap the hips so the bell floats to chest height; arms are ropes; plank at the top; never squat the swing.","SUPERSET - straight to the next move",40,5,75,65,"Upgrade: single-arm swing, then heavy dumbbell swing","B_x0tp3HIbk","Single-Leg Glute Bridge",3,10,15,"10-15","Harder: single-leg hip thrust with 3 s hold at the top","3NXv0Nany-Q"]
  ];

  /* upgrade ladders: slot, name, start rung, max rung, focus */
  D.ladders = [
["A4","Vertical Pull Ladder",3,11,"Lats, scapular strength & pulling power"],
["A8","Hang & Grip Ladder",1,6,"Grip, shoulder decompression & wrist-forearm endurance"],
["A9","Vertical & Spike-Jump Ladder",1,6,"Volleyball spike take-off & vertical power"],
["B2","Vertical Push / Handstand Ladder",2,8,"Overhead pressing strength & shoulder stability"],
["B3","Upper-Body Plyometric Ladder",1,6,"Ballistic chest, shoulder & triceps snap"],
["B8","Anterior Core Ladder",1,6,"Trunk stiffness, ribs-to-pelvis control"],
["C8","Anti-Rotation / Lateral Core Ladder",1,6,"Obliques, quadratus lumborum & adductor-hip stability"],
["I1","Lower-Body Isometric Ladder",1,6,"Tendon stiffness & isometric leg strength"],
["L1","Lateral Bound & Skater Ladder",1,6,"Lateral power, hip stability & deceleration"],
["S1","Cricket Shuttle & Sprint Ladder",1,6,"Cardio power, repeat-sprint stamina & leanness"]
  ];
  /* slot, rung, name, sets, target, min, max, unit, video, graduate-when */
  D.rungs = [
["A4",1,"Slow Negative Pull-Up (5 s lowering)",4,"3-4",3,4,"reps","bRkYqM9lmro","All 4 sets at 4 reps or more"],
["A4",2,"Chin-Up (supinated grip)",4,"4-6",4,6,"reps","mGm7kDOSrkM","All 4 sets at 6 reps or more"],
["A4",3,"Strict Pull-Up (overhand)",4,"3-5",3,5,"reps","a8HMbS_wDK4","All 4 sets at 5 reps or more"],
["A4",4,"Wide-Grip Pull-Up",4,"4-6",4,6,"reps","9A6NPVPzkqQ","All 4 sets at 6 reps or more"],
["A4",5,"Explosive Pull-Up (chest to bar)",4,"3-5",3,5,"reps","L2PJ8pT6qR0","All 4 sets at 5 reps or more"],
["A4",6,"L-Sit Pull-Up",4,"4-6",4,6,"reps","QHVbofO5SN8","All 4 sets at 6 reps or more"],
["A4",7,"Archer Pull-Up (per side)",4,"3-5",3,5,"reps","_LGLKUiQH5k","All 4 sets at 5 reps or more"],
["A4",8,"Weighted Pull-Up (+10 lb DB between feet)",4,"4-6",4,6,"reps","IJwkEqKZMr0","All 4 sets at 6 reps or more"],
["A4",9,"Weighted Pull-Up (+20 lb DB between feet)",4,"4-6",4,6,"reps","IJwkEqKZMr0","All 4 sets at 6 reps or more"],
["A4",10,"Typewriter Pull-Up (per side)",3,"3-5",3,5,"reps","RjZoCUR_dGQ","All 3 sets at 5 reps or more"],
["A4",11,"One-Arm Chin-Up Negative (5 s, per arm)",3,"2-3",2,3,"reps","Reh0KUPLHbQ","All 3 sets at 3 reps or more"],
["A8",1,"Dead Hang",3,"30-45",30,45,"sec","g0I7Jv3oqKw","All 3 sets at 45 sec or more"],
["A8",2,"Dead Hang (long hold)",3,"45-60",45,60,"sec","g0I7Jv3oqKw","All 3 sets at 60 sec or more"],
["A8",3,"Active Hang (shoulders depressed)",3,"25-40",25,40,"sec","1I9JZz8iNFA","All 3 sets at 40 sec or more"],
["A8",4,"Towel Hang (thick grip)",3,"20-30",20,30,"sec","gvgpRes6FwA","All 3 sets at 30 sec or more"],
["A8",5,"Assisted Single-Arm Hang (per arm)",3,"10-20",10,20,"sec","sXGkybG2X-8","All 3 sets at 20 sec or more"],
["A8",6,"Single-Arm Dead Hang (per arm)",3,"8-15",8,15,"sec","AVEe_bLMdbo","All 3 sets at 15 sec or more"],
["A9",1,"Countermovement Vertical Jump",4,"4-6",4,6,"reps","sLvArswhYMQ","All 4 sets at 6 reps or more"],
["A9",2,"Two-Step Approach Jump",4,"4-6",4,6,"reps","H45Bv8bsWHo","All 4 sets at 6 reps or more"],
["A9",3,"Depth Drop to Vertical Jump (12 in step)",4,"3-5",3,5,"reps","vZgJaa0izPU","All 4 sets at 5 reps or more"],
["A9",4,"Three-Step Approach Jump (spike take-off)",4,"4-5",4,5,"reps","FTaVML5-hgM","All 4 sets at 5 reps or more"],
["A9",5,"Depth Jump (18 in step)",4,"3-4",3,4,"reps","EqKPPvjciZ0","All 4 sets at 4 reps or more"],
["A9",6,"Single-Leg Approach Hop (per leg)",3,"3-5",3,5,"reps","9uJKPxVvwl8","All 3 sets at 5 reps or more"],
["B2",1,"Pike Push-Up (feet elevated)",4,"6-10",6,10,"reps","GoMrYWx6Cy8","All 4 sets at 10 reps or more"],
["B2",2,"Wall-Assisted Handstand Push-Up (full range)",4,"3-5",3,5,"reps","h5m_DahOz7E","All 4 sets at 5 reps or more"],
["B2",3,"Wall Handstand Push-Up (3 s lowering)",4,"4-6",4,6,"reps","abdkULQ2ZWQ","All 4 sets at 6 reps or more"],
["B2",4,"Deficit Wall Handstand Push-Up (hands on two DBs)",4,"3-5",3,5,"reps","ngexV8j0gV0","All 4 sets at 5 reps or more"],
["B2",5,"Freestanding Handstand Hold (kick-up)",5,"20-40",20,40,"sec","mrCHgRkWj18","All 5 sets at 40 sec or more"],
["B2",6,"Wall Handstand Shoulder Taps",4,"10-16",10,16,"reps","1bNOGG3Dpow","All 4 sets at 16 reps or more"],
["B2",7,"Freestanding Handstand Push-Up Negative (5 s)",4,"2-4",2,4,"reps","-vGiQQ1Tyqc","All 4 sets at 4 reps or more"],
["B2",8,"Freestanding Handstand Push-Up",4,"2-5",2,5,"reps","P-ycX0-CGTA","All 4 sets at 5 reps or more"],
["B3",1,"Plyometric Clapping Push-Up",4,"4-6",4,6,"reps","EYwWCgM198U","All 4 sets at 6 reps or more"],
["B3",2,"Double-Clap Push-Up",4,"3-5",3,5,"reps","qF4axyFgZ14","All 4 sets at 5 reps or more"],
["B3",3,"Depth Plyo Push-Up (drop from two DBs)",4,"4-6",4,6,"reps","vs-0Ei4_pf8","All 4 sets at 6 reps or more"],
["B3",4,"Staggered-Hand Plyo Push-Up (per side)",4,"4-6",4,6,"reps","fSu2feOoaEY","All 4 sets at 6 reps or more"],
["B3",5,"Archer Plyo Push-Up (per side)",4,"3-5",3,5,"reps","91e47oNbSdA","All 4 sets at 5 reps or more"],
["B3",6,"Single-Arm Explosive Push-Up (hand on step, per side)",3,"3-5",3,5,"reps","zGFockQwJhs","All 3 sets at 5 reps or more"],
["B8",1,"Front Plank",3,"45-60",45,60,"sec","zcfTkd_PG54","All 3 sets at 60 sec or more"],
["B8",2,"Hollow Body Hold",3,"30-45",30,45,"sec","0yPin8hSc8o","All 3 sets at 45 sec or more"],
["B8",3,"Hollow Rocks",3,"15-25",15,25,"reps","gas_AFCRPxY","All 3 sets at 25 reps or more"],
["B8",4,"Tuck L-Sit (floor / DB handles)",4,"12-20",12,20,"sec","iuSSvla04V8","All 4 sets at 20 sec or more"],
["B8",5,"L-Sit (floor / DB handles)",4,"12-25",12,25,"sec","yZgRspjPXMQ","All 4 sets at 25 sec or more"],
["B8",6,"V-Sit Hold (compression)",4,"10-20",10,20,"sec","3tQuBuZLma4","All 4 sets at 20 sec or more"],
["C8",1,"Side Plank (per side)",3,"30-45",30,45,"sec","0M-erHBl48U","All 3 sets at 45 sec or more"],
["C8",2,"Side Plank with Top-Leg Lift (per side)",3,"25-40",25,40,"sec","_7QX12HLgd8","All 3 sets at 40 sec or more"],
["C8",3,"Side Plank Reach-Through (per side)",3,"10-12",10,12,"reps","q4VW3TXjFNA","All 3 sets at 12 reps or more"],
["C8",4,"Copenhagen Plank - short lever (per side)",3,"20-30",20,30,"sec","tP6EDVk1f0E","All 3 sets at 30 sec or more"],
["C8",5,"Copenhagen Plank - long lever (per side)",3,"20-30",20,30,"sec","gsWpUFyVRyM","All 3 sets at 30 sec or more"],
["C8",6,"Copenhagen Hip Adduction Reps (per side)",3,"8-12",8,12,"reps","gkspeKkEu6k","All 3 sets at 12 reps or more"],
["I1",1,"Wall Sit (90 degrees)",3,"30-45",30,45,"sec","BlEdrvoYCZc","All 3 sets at 45 sec or more"],
["I1",2,"Wall Sit - long hold",3,"45-60",45,60,"sec","6Li55TURhVg","All 3 sets at 60 sec or more"],
["I1",3,"Isometric Split-Squat Hold (per leg)",3,"20-30",20,30,"sec","vTSYqeBRV9I","All 3 sets at 30 sec or more"],
["I1",4,"Spanish Squat Hold (band)",3,"30-45",30,45,"sec","ifBljLvfb3U","All 3 sets at 45 sec or more"],
["I1",5,"Single-Leg Wall Sit (per leg)",3,"20-30",20,30,"sec","feycgHkZxvg","All 3 sets at 30 sec or more"],
["I1",6,"Single-Leg Calf Raise Hold (per leg)",3,"30-40",30,40,"sec","x1LhV2nj01Q","All 3 sets at 40 sec or more"],
["L1",1,"Lateral Shuffle & Stick (per side)",3,"6-8",6,8,"reps","4aWHIqcsSdQ","All 3 sets at 8 reps or more"],
["L1",2,"Skater Hops (continuous, per side)",3,"8-10",8,10,"reps","9_jLW6VkU8A","All 3 sets at 10 reps or more"],
["L1",3,"Lateral Bound & Stick (per side)",4,"5-6",5,6,"reps","gVOcVNQ6h5U","All 4 sets at 6 reps or more"],
["L1",4,"Continuous Lateral Bounds (per side)",4,"6-8",6,8,"reps","Rlf8hQ-Jzis","All 4 sets at 8 reps or more"],
["L1",5,"Lateral Bound to Vertical Jump (per side)",4,"4-6",4,6,"reps","dDnXzPucFfw","All 4 sets at 6 reps or more"],
["L1",6,"Lateral Bound to Approach Spike Jump (per side)",4,"3-5",3,5,"reps","dDnXzPucFfw","All 4 sets at 5 reps or more"],
["S1",1,"22-Yard Shuttle Runs (jog pace)",4,"4-6",4,6,"reps","qkJyEPLCx3g","All 4 sets at 6 reps or more"],
["S1",2,"22-Yard Shuttle Runs (80% effort)",5,"4-6",4,6,"reps","Y6rRp7oPQzI","All 5 sets at 6 reps or more"],
["S1",3,"20 m Acceleration Sprints",5,"4-6",4,6,"reps","bl4mYj9y1ho","All 5 sets at 6 reps or more"],
["S1",4,"Run-Between-Wickets Sprint-Turn-Sprint",5,"4-6",4,6,"reps","x1TRyqlX6p8","All 5 sets at 6 reps or more"],
["S1",5,"5-10-5 Pro-Agility Shuttle",5,"4-6",4,6,"reps","9TiLF0n6n-M","All 5 sets at 6 reps or more"],
["S1",6,"30 m Max-Effort Sprints",5,"3-5",3,5,"reps","gLdeWg4-QJs","All 5 sets at 5 reps or more"]
  ];

  /* progression table: class -> block type -> [sets, minReps, maxReps, loadFactor] */
  D.cfg = {
    MAIN:  {T1:[3,8,10,0.9],T2:[4,6,8,1],T3:[5,3,5,1.12],T4:[4,3,5,1],T5:[3,4,6,1.06],T6:[4,8,12,0.92],T7:[3,4,6,1.04]},
    OLY:   {T1:[4,3,3,0.9],T2:[5,3,3,1],T3:[5,2,3,1.06],T4:[5,2,3,0.97],T5:[4,2,3,1.04],T6:[4,3,3,0.92],T7:[3,3,3,1]},
    PLY:   {T1:[3,5,5,0.9],T2:[4,5,5,1],T3:[3,4,5,1.05],T4:[5,3,4,0.9],T5:[4,3,5,0.95],T6:[3,6,8,0.9],T7:[3,4,5,0.95]},
    ACC:   {T1:[3,12,15,0.9],T2:[3,10,12,1],T3:[3,8,10,1.06],T4:[3,8,10,1],T5:[3,8,12,1],T6:[3,12,15,0.92],T7:[3,8,10,1]},
    WRIST: {T1:[3,12,20,1],T2:[3,12,20,1],T3:[3,12,20,1],T4:[3,12,20,1],T5:[3,12,20,1],T6:[3,15,20,1],T7:[3,12,20,1]},
    CUFF:  {T1:[3,12,15,1],T2:[3,10,15,1],T3:[3,8,12,1],T4:[3,8,12,1],T5:[3,8,12,1],T6:[3,12,15,1],T7:[3,10,12,1]},
    CARRY: {T1:[3,30,40,0.9],T2:[3,30,45,1],T3:[3,30,45,1.05],T4:[3,20,30,0.95],T5:[3,30,45,1.05],T6:[3,40,60,0.95],T7:[3,30,40,1]}
  };

  /* block types: name, focus, main lifts, wrist & cuff */
  D.types = {
    T1:["Tendon & Technique","Build tissue tolerance in wrists, cuff & tendons; clean technique on cleans/jerks; 3-RIR everywhere.","Main 3 x 8-10  |  Oly 4 x 3","Wrist 3 x 12-20  |  Cuff 3 x 12-15"],
    T2:["Strength Base","Lean muscle and base strength with controlled eccentrics; progress wrist and cuff loads weekly.","Main 4 x 6-8  |  Oly 5 x 3","Wrist 3 x 12-20  |  Cuff 3 x 10-15"],
    T3:["Max Strength","Peak strength on squat, push press & power clean; heaviest wrist loads; benchmark at block end.","Main 5 x 3-5  |  Oly 5 x 2-3","Wrist 3 x 12-20  |  Cuff 3 x 8-12"],
    T4:["Power & RFD","Convert strength into speed: jumps, jerks, cleans & plyos at max intent.","Main 4 x 3-5  |  Oly 5 x 2-3","Wrist 3 x 12-20  |  Cuff 3 x 8-12"],
    T5:["Sport Peak","Sport-specific peaking: crisp sets, benchmark testing, freshest legs for match days.","Main 3 x 4-6  |  Oly 4 x 2-3","Wrist 3 x 12-20  |  Cuff 3 x 8-12"],
    T6:["Lean Work Capacity","High-rep density work: leaner tissue, more stamina, controlled joint stress.","Main 4 x 8-12  |  Oly 4 x 3","Wrist 3 x 15-20  |  Cuff 3 x 12-15"],
    T7:["In-Season Maintenance","Hold the gains with low-volume, high-quality sets during the match season.","Main 3 x 4-6  |  Oly 3 x 3","Wrist 3 x 12-20  |  Cuff 3 x 10-12"]
  };
  /* block type for blocks 1..79 (79 = final benchmark block) */
  D.blockTypes = "T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T1,T2,T2,T3,T4,T5,T6,T7,T7,T2,T3,T4,T5,T5".split(",");

  /* exercise variants (index per week, per workout letter) */
  D.variants = {
    A: [["A2","A3","A4","A5","A6","A7","A8"], ["A2","A3","A4","A5","A6","A7","B8"]],
    B: [["B1P","B2","B4","B6","B7","B5"], ["B1P","B2","B4","B6","B7","C4"], ["B1J","B2","B4","B6","B7","B5"], ["B1J","B2","B4","B6","B7","C4"]],
    D: [["A9","A1","B3","L1","S1","I1"]],
    C: [["C1P","C2","C7","C3","C5","C9","C6"], ["C1P","C2","C7","C3","C5","C8"], ["C1C","C2","C7","C3","C5","C9","C6"], ["C1C","C2","C7","C3","C5","C8"]]
  };
  /* order / superset labels by workout and exercise count */
  D.groups = {
    A: ["1","2a","2b","3a","3b","3c","4"],
    B: ["1","2","3a","3b","3c","4"],
    D: ["1","2a","2b","3","4","5"],
    C7: ["1","2a","2b","3a","3b","4a","4b"],
    C6: ["1","2a","2b","3a","3b","4"]
  };
  D.titles = {
    A: "Lower Strength & Pull",
    B: "Overhead Strength & Shoulders",
    D: "Athletic Power \u00b7 Jumps, Lateral & Cardio",
    C: "Olympic Power & Posterior"
  };
  /* four digits per week = variant index for workouts A,B,D,C */
  (function(){
    var pat=["0000110100001101","0202130302021303","0200130102001301"];
    var seq="0001210000121000121000012100012100001210001210000121000121000012100012100001211";
    D.weekVar=[];
    for(var b=0;b<seq.length;b++){var p=pat[+seq[b]];for(var k=0;k<4;k++)D.weekVar.push(p.substr(k*4,4));}
  })();

  g.ES_DATA = D;
  if (typeof module !== "undefined" && module.exports) module.exports = D;
})(typeof window !== "undefined" ? window : globalThis);
