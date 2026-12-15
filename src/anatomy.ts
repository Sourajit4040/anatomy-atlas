export type System = "Skeletal" | "Muscular" | "Nervous" | "Vascular" | "Fascial" | "Integumentary" | "Visceral";
export type LayerId = "skin" | "fascia" | "muscle" | "organs" | "vascular" | "nervous" | "skeletal";
export type Vec3 = [number, number, number];

export interface Structure {
  id: string;
  name: string;
  latin?: string;
  sourceId?: string;
  source?: string;
  system: System;
  layer: LayerId;
  description: string;
  innervation?: string;
  bloodSupply?: string;
  originInsertion?: string;
  landmarks?: string;
  clinical?: string;
  connections: string[];
}

export const layerInfo: { id: LayerId; label: string; color: string }[] = [
  { id: "skin", label: "Skin", color: "#d2a18c" },
  { id: "fascia", label: "Fascia", color: "#bcb2d3" },
  { id: "muscle", label: "Muscular", color: "#c6655f" },
  { id: "organs", label: "Organs", color: "#bd806d" },
  { id: "vascular", label: "Vascular", color: "#df655f" },
  { id: "nervous", label: "Nervous", color: "#edc66c" },
  { id: "skeletal", label: "Skeletal", color: "#d8d1bd" },
];

export const registry: Record<string, Structure> = {
  skull: {
    id: "skull", name: "Skull", latin: "Cranium", system: "Skeletal", layer: "skeletal",
    description: "The cranial and facial bones protect the brain and form the framework of the face.",
    landmarks: "Includes the frontal, parietal, temporal, occipital, sphenoid and ethmoid bones; the foramen magnum transmits the medulla and vertebral arteries.",
    clinical: "Assess cranial sutures, orbital margins and the pterion; a fracture at the pterion can injure the middle meningeal artery.",
    connections: ["cervical-spine", "spinal-cord"],
  },
  "cervical-spine": {
    id: "cervical-spine", name: "Cervical vertebrae", latin: "Vertebrae cervicales", system: "Skeletal", layer: "skeletal",
    description: "Seven vertebrae support the head and protect the cervical spinal cord.",
    landmarks: "C1 (atlas) supports the occipital condyles; C2 (axis) bears the dens. Transverse foramina carry vertebral vessels.",
    clinical: "The C7 spinous process is a palpable landmark. C-spine trauma can threaten the cord and vertebral arteries.",
    connections: ["skull", "thoracic-spine", "spinal-cord", "brachial-plexus"],
  },
  "thoracic-spine": {
    id: "thoracic-spine", name: "Thoracic vertebrae", latin: "Vertebrae thoracicae", system: "Skeletal", layer: "skeletal",
    description: "Twelve vertebrae articulate with the ribs and form the posterior thoracic wall.",
    landmarks: "Costal facets articulate with ribs; the vertebral canal encloses the spinal cord.",
    clinical: "Thoracic kyphosis and vertebral compression fractures are common clinical considerations.",
    connections: ["cervical-spine", "lumbar-spine", "ribs", "spinal-cord"],
  },
  "lumbar-spine": {
    id: "lumbar-spine", name: "Lumbar vertebrae", latin: "Vertebrae lumbales", system: "Skeletal", layer: "skeletal",
    description: "Five large vertebrae carry substantial trunk load and articulate with the sacrum.",
    landmarks: "Large vertebral bodies, short stout spinous processes and the L4–L5 intercristal plane.",
    clinical: "The cauda equina occupies the canal below the conus medullaris; lumbar puncture is commonly performed at L3–L4 or L4–L5.",
    connections: ["thoracic-spine", "pelvis", "spinal-cord", "sciatic-nerve"],
  },
  ribs: {
    id: "ribs", name: "Rib cage", latin: "Costae et sternum", system: "Skeletal", layer: "skeletal",
    description: "The ribs, sternum and thoracic vertebrae protect the heart and lungs and assist ventilation.",
    landmarks: "True ribs 1–7 attach directly to the sternum; ribs 8–10 attach indirectly; ribs 11–12 are floating ribs.",
    clinical: "The neurovascular bundle runs in the costal groove, arranged superior-to-inferior as vein, artery, nerve.",
    connections: ["thoracic-spine", "sternum", "aorta"],
  },
  sternum: {
    id: "sternum", name: "Sternum", latin: "Sternum", system: "Skeletal", layer: "skeletal",
    description: "The manubrium, body and xiphoid process form the anterior midline anchor for the rib cage.",
    landmarks: "The sternal angle marks the second costal cartilage and the T4/T5 transverse plane.",
    clinical: "The body of the sternum is a standard site for bone-marrow aspiration in selected settings.",
    connections: ["ribs", "pectoralis-major"],
  },
  pelvis: {
    id: "pelvis", name: "Pelvic girdle", latin: "Cingulum membri inferioris", system: "Skeletal", layer: "skeletal",
    description: "The paired hip bones and sacrum transfer trunk weight to the lower limbs.",
    landmarks: "The iliac crest, anterior superior iliac spine, acetabulum and pubic symphysis are key surface landmarks.",
    clinical: "Pelvic-ring injury can cause major hemorrhage; the acetabulum forms the hip joint socket.",
    connections: ["femur", "lumbar-spine", "femoral-artery", "sciatic-nerve"],
  },
  humerus: {
    id: "humerus", name: "Humerus", latin: "Humerus", system: "Skeletal", layer: "skeletal",
    description: "The long bone of the arm articulates with the scapula proximally and radius and ulna distally.",
    landmarks: "Head, greater and lesser tubercles, surgical neck, deltoid tuberosity, capitulum and trochlea.",
    clinical: "A surgical-neck fracture may injure the axillary nerve; a midshaft fracture may affect the radial nerve.",
    connections: ["biceps-brachii", "brachial-artery", "radial-nerve", "ulna"],
  },
  ulna: {
    id: "ulna", name: "Ulna", latin: "Ulna", system: "Skeletal", layer: "skeletal",
    description: "The medial forearm bone forms the hinge component of the elbow joint.",
    landmarks: "The olecranon and coronoid processes embrace the trochlea; the ulnar styloid is distal.",
    clinical: "The ulnar nerve passes posterior to the medial epicondyle and is vulnerable to traction or compression.",
    connections: ["humerus", "median-nerve", "radial-artery"],
  },
  radius: {
    id: "radius", name: "Radius", latin: "Radius", system: "Skeletal", layer: "skeletal",
    description: "The lateral forearm bone rotates around the ulna during pronation and supination.",
    landmarks: "Radial head, radial tuberosity, distal radial notch, styloid process and dorsal tubercle.",
    clinical: "The distal radius is a common fracture site; assess median-nerve function and distal perfusion after injury.",
    connections: ["humerus", "ulna", "biceps-brachii", "radial-artery"],
  },
  femur: {
    id: "femur", name: "Femur", latin: "Femur", system: "Skeletal", layer: "skeletal",
    description: "The femur is the longest bone and transmits load between the hip and knee.",
    landmarks: "Head, neck, greater and lesser trochanters, linea aspera, condyles and intercondylar fossa.",
    clinical: "Femoral-neck fractures can compromise retinacular vessels supplying the femoral head.",
    connections: ["pelvis", "quadriceps", "femoral-artery", "tibia"],
  },
  tibia: {
    id: "tibia", name: "Tibia", latin: "Tibia", system: "Skeletal", layer: "skeletal",
    description: "The tibia is the primary weight-bearing bone of the leg.",
    landmarks: "The tibial tuberosity, anterior crest, medial malleolus and condyles are palpable landmarks.",
    clinical: "The subcutaneous anterior border is susceptible to direct trauma.",
    connections: ["femur", "gastrocnemius", "femoral-artery"],
  },
  "pectoralis-major": {
    id: "pectoralis-major", name: "Pectoralis major", latin: "Musculus pectoralis major", system: "Muscular", layer: "muscle",
    description: "A broad, superficial chest muscle that adducts and medially rotates the humerus.",
    innervation: "Lateral and medial pectoral nerves (C5–T1).",
    bloodSupply: "Pectoral branch of the thoracoacromial trunk and lateral thoracic artery.",
    originInsertion: "Origin: medial clavicle, sternum and upper costal cartilages. Insertion: lateral lip of the intertubercular sulcus.",
    clinical: "The anterior axillary fold is formed by its inferior border; weakness affects pushing and climbing movements.",
    connections: ["sternum", "humerus", "brachial-plexus", "axillary-artery"],
  },
  deltoid: {
    id: "deltoid", name: "Deltoid", latin: "Musculus deltoideus", system: "Muscular", layer: "muscle",
    description: "The shoulder cap muscle abducts the arm after initiation and contributes to flexion and extension.",
    innervation: "Axillary nerve (C5–C6).",
    bloodSupply: "Posterior circumflex humeral artery and deltoid branch of the thoracoacromial artery.",
    originInsertion: "Origin: lateral clavicle, acromion and scapular spine. Insertion: deltoid tuberosity.",
    clinical: "Test abduction from 15° to 90° and sensation over the regimental-badge area after shoulder injury.",
    connections: ["humerus", "brachial-plexus", "axillary-artery"],
  },
  "biceps-brachii": {
    id: "biceps-brachii", name: "Biceps brachii", latin: "Musculus biceps brachii", system: "Muscular", layer: "muscle",
    description: "A two-headed anterior arm muscle that flexes the elbow and supinates the forearm.",
    innervation: "Musculocutaneous nerve (C5–C7).",
    bloodSupply: "Muscular branches of the brachial artery.",
    originInsertion: "Origin: supraglenoid tubercle (long head) and coracoid process (short head). Insertion: radial tuberosity and bicipital aponeurosis.",
    clinical: "The biceps tendon reflex predominantly tests C5–C6. The tendon is palpable in the cubital fossa.",
    connections: ["humerus", "radius", "brachial-artery", "brachial-plexus"],
  },
  "rectus-abdominis": {
    id: "rectus-abdominis", name: "Rectus abdominis", latin: "Musculus rectus abdominis", system: "Muscular", layer: "muscle",
    description: "Paired vertical abdominal muscles flex the trunk and stabilize the abdominal wall.",
    innervation: "Thoracoabdominal nerves (T7–T11) and subcostal nerve (T12).",
    bloodSupply: "Superior and inferior epigastric arteries.",
    originInsertion: "Origin: pubic crest and symphysis. Insertion: xiphoid process and costal cartilages 5–7.",
    clinical: "The linea alba is the midline surgical approach; segmental innervation is assessed with abdominal reflexes.",
    connections: ["sternum", "pelvis", "aorta"],
  },
  quadriceps: {
    id: "quadriceps", name: "Quadriceps femoris", latin: "Musculus quadriceps femoris", system: "Muscular", layer: "muscle",
    description: "Four anterior thigh muscles extend the knee; rectus femoris also flexes the hip.",
    innervation: "Femoral nerve (L2–L4).",
    bloodSupply: "Femoral and profunda femoris branches.",
    originInsertion: "Origin: femoral shaft and anterior inferior iliac spine. Insertion: patella and tibial tuberosity via the patellar ligament.",
    clinical: "The patellar tendon reflex tests L3–L4, primarily L4; weakness can impair stair climbing.",
    connections: ["femur", "tibia", "femoral-artery", "sciatic-nerve"],
  },
  gastrocnemius: {
    id: "gastrocnemius", name: "Gastrocnemius", latin: "Musculus gastrocnemius", system: "Muscular", layer: "muscle",
    description: "The superficial calf muscle plantarflexes the ankle and assists knee flexion.",
    innervation: "Tibial nerve (S1–S2).",
    bloodSupply: "Sural branches of the popliteal artery.",
    originInsertion: "Origin: medial and lateral femoral condyles. Insertion: calcaneus via the calcaneal (Achilles) tendon.",
    clinical: "The Achilles reflex tests S1–S2. A Thompson test helps evaluate Achilles tendon rupture.",
    connections: ["femur", "tibia", "sciatic-nerve", "femoral-artery"],
  },
  aorta: {
    id: "aorta", name: "Aorta", latin: "Aorta", system: "Vascular", layer: "vascular",
    description: "The largest artery carries oxygenated blood from the left ventricle to systemic circulation.",
    bloodSupply: "Gives rise to the coronary, arch, thoracic and abdominal arterial branches.",
    clinical: "The abdominal aorta bifurcates near L4; aneurysm screening and pulse examination are clinically important.",
    connections: ["carotid-artery", "brachial-artery", "femoral-artery", "ribs"],
  },
  "carotid-artery": {
    id: "carotid-artery", name: "Common carotid arteries", latin: "Arteriae carotides communes", system: "Vascular", layer: "vascular",
    description: "Paired neck arteries divide into internal and external carotid arteries.",
    landmarks: "Bifurcation is typically near the upper border of the thyroid cartilage (C3–C4); carotid sinus is a baroreceptor.",
    clinical: "Carotid pulse is assessed medial to the sternocleidomastoid; avoid simultaneous bilateral compression.",
    connections: ["aorta", "skull", "jugular-vein"],
  },
  "brachial-artery": {
    id: "brachial-artery", name: "Brachial artery", latin: "Arteria brachialis", system: "Vascular", layer: "vascular",
    description: "Continuation of the axillary artery, supplying the arm before dividing in the cubital fossa.",
    landmarks: "The artery runs medial to the biceps tendon in the cubital fossa and divides into radial and ulnar arteries.",
    clinical: "A common site for blood-pressure auscultation and pulse assessment.",
    connections: ["aorta", "humerus", "biceps-brachii", "median-nerve", "brachial-vein"],
  },
  "axillary-artery": {
    id: "axillary-artery", name: "Axillary artery", latin: "Arteria axillaris", system: "Vascular", layer: "vascular",
    description: "The continuation of the subclavian artery supplies the axilla and proximal upper limb.",
    landmarks: "Extends from the lateral border of the first rib to the inferior border of teres major.",
    clinical: "The artery is divided into three parts by pectoralis minor; its pulse is assessed in the axilla.",
    connections: ["aorta", "brachial-artery", "pectoralis-major", "deltoid"],
  },
  "radial-artery": {
    id: "radial-artery", name: "Radial artery", latin: "Arteria radialis", system: "Vascular", layer: "vascular",
    description: "A terminal branch of the brachial artery that supplies the lateral forearm and contributes to the deep palmar arch.",
    landmarks: "The pulse is palpable at the wrist lateral to the flexor carpi radialis tendon.",
    clinical: "A common site for arterial pulse assessment and arterial blood sampling.",
    connections: ["brachial-artery", "radius", "ulna"],
  },
  "femoral-artery": {
    id: "femoral-artery", name: "Femoral artery", latin: "Arteria femoralis", system: "Vascular", layer: "vascular",
    description: "The main arterial supply to the lower limb, continuing from the external iliac artery.",
    landmarks: "Palpable at the mid-inguinal point; passes beneath the inguinal ligament into the femoral triangle.",
    clinical: "A major access site for catheterization; the femoral pulse is assessed below the inguinal ligament.",
    connections: ["aorta", "pelvis", "femur", "quadriceps", "femoral-vein"],
  },
  "vena-cava": {
    id: "vena-cava", name: "Vena cava", latin: "Vena cava", system: "Vascular", layer: "vascular",
    description: "The superior and inferior venae cavae return systemic venous blood to the right atrium.",
    landmarks: "The inferior vena cava ascends to the right of the abdominal aorta and passes through the diaphragm at T8.",
    clinical: "The IVC is a key landmark in abdominal imaging and venous access planning.",
    connections: ["femoral-vein", "brachial-vein"],
  },
  "jugular-vein": {
    id: "jugular-vein", name: "Internal jugular veins", latin: "Venae jugulares internae", system: "Vascular", layer: "vascular",
    description: "Paired deep neck veins drain the brain and deep structures of the face and neck.",
    landmarks: "They descend within the carotid sheath, lateral to the common carotid artery.",
    clinical: "A common site for central venous access; ultrasound guidance helps identify adjacent arterial structures.",
    connections: ["carotid-artery", "brachial-vein"],
  },
  "brachial-vein": {
    id: "brachial-vein", name: "Brachial veins", latin: "Venae brachiales", system: "Vascular", layer: "vascular",
    description: "Paired deep veins accompany the brachial artery and drain the arm into the axillary vein.",
    connections: ["brachial-artery", "jugular-vein", "vena-cava"],
  },
  "femoral-vein": {
    id: "femoral-vein", name: "Femoral vein", latin: "Vena femoralis", system: "Vascular", layer: "vascular",
    description: "The major deep vein of the thigh returns lower-limb blood to the external iliac vein.",
    landmarks: "Within the femoral triangle, it lies medial to the femoral artery.",
    clinical: "Deep venous thrombosis may extend proximally and carries a risk of pulmonary embolism.",
    connections: ["femoral-artery", "vena-cava"],
  },
  "spinal-cord": {
    id: "spinal-cord", name: "Spinal cord", latin: "Medulla spinalis", system: "Nervous", layer: "nervous",
    description: "The CNS structure within the vertebral canal relays ascending sensory and descending motor pathways.",
    innervation: "Segmental spinal nerves arise from dorsal sensory and ventral motor roots.",
    clinical: "The adult cord typically terminates near L1–L2; lumbar puncture is performed below this level.",
    connections: ["cervical-spine", "thoracic-spine", "brachial-plexus", "sciatic-nerve"],
  },
  "brachial-plexus": {
    id: "brachial-plexus", name: "Brachial plexus", latin: "Plexus brachialis", system: "Nervous", layer: "nervous",
    description: "Ventral rami C5–T1 form the plexus supplying motor and sensory function to the upper limb.",
    innervation: "Roots → trunks → divisions → cords → terminal branches.",
    clinical: "Upper-trunk traction can cause an Erb-Duchenne palsy; lower-trunk injury can affect intrinsic hand function.",
    connections: ["spinal-cord", "median-nerve", "radial-nerve", "ulnar-nerve", "deltoid", "biceps-brachii"],
  },
  "femoral-nerve": {
    id: "femoral-nerve", name: "Femoral nerve", latin: "Nervus femoralis", system: "Nervous", layer: "nervous",
    description: "A lumbar plexus nerve supplying the anterior thigh and sensation over the anterior thigh and medial leg.",
    innervation: "L2–L4 posterior divisions; motor to iliacus, sartorius and quadriceps femoris.",
    clinical: "The patellar reflex and knee extension help assess femoral nerve function and L2–L4 roots.",
    connections: ["lumbar-spine", "pelvis", "quadriceps", "femoral-artery"],
  },
  "median-nerve": {
    id: "median-nerve", name: "Median nerve", latin: "Nervus medianus", system: "Nervous", layer: "nervous",
    description: "A terminal branch of the brachial plexus supplying most forearm flexors and thenar muscles.",
    innervation: "Motor: most forearm flexors and thenar eminence. Sensory: lateral palm and palmar lateral 3½ digits.",
    clinical: "Compression in the carpal tunnel may cause nocturnal paresthesia and thenar weakness.",
    connections: ["brachial-plexus", "brachial-artery", "ulna"],
  },
  "radial-nerve": {
    id: "radial-nerve", name: "Radial nerve", latin: "Nervus radialis", system: "Nervous", layer: "nervous",
    description: "The largest branch of the posterior cord supplies the posterior arm and forearm compartments.",
    innervation: "Motor: extensors of elbow, wrist and fingers. Sensory: posterior arm/forearm and dorsolateral hand.",
    clinical: "A humeral shaft injury can cause wrist drop; test wrist extension and sensation in the first dorsal web space.",
    connections: ["brachial-plexus", "humerus"],
  },
  "ulnar-nerve": {
    id: "ulnar-nerve", name: "Ulnar nerve", latin: "Nervus ulnaris", system: "Nervous", layer: "nervous",
    description: "A terminal branch of the medial cord that supplies intrinsic hand muscles and selected forearm flexors.",
    innervation: "Motor: flexor carpi ulnaris, medial flexor digitorum profundus and most intrinsic hand muscles.",
    clinical: "Compression at the cubital tunnel or Guyon canal can impair finger abduction and adduction.",
    connections: ["brachial-plexus", "ulna", "brachial-artery"],
  },
  "sciatic-nerve": {
    id: "sciatic-nerve", name: "Sciatic nerve", latin: "Nervus ischiadicus", system: "Nervous", layer: "nervous",
    description: "The largest nerve in the body supplies the posterior thigh and, through its branches, most of the leg and foot.",
    innervation: "Tibial and common fibular divisions (L4–S3).",
    clinical: "Radiculopathy and deep-gluteal irritation can mimic sciatic neuropathy; correlate with dermatomal and myotomal findings.",
    connections: ["spinal-cord", "pelvis", "quadriceps", "gastrocnemius"],
  },
  "superficial-fascia": {
    id: "superficial-fascia", name: "Superficial fascia", latin: "Tela subcutanea", system: "Fascial", layer: "fascia",
    description: "Loose connective tissue deep to the skin that contains variable fat, superficial vessels and cutaneous nerves.",
    clinical: "Its composition and continuity vary by region; it provides a gliding plane for skin.",
    connections: ["skin-shell", "pectoralis-major", "rectus-abdominis"],
  },
  "skin-shell": {
    id: "skin-shell", name: "Integument", latin: "Integumentum commune", system: "Integumentary", layer: "skin",
    description: "The skin forms the body's protective outer barrier and contributes to sensation and thermoregulation.",
    clinical: "Surface landmarks and dermatomes help localize underlying structures and neurologic deficits.",
    connections: ["superficial-fascia"],
  },
  brain: {
    id: "brain", name: "Brain", latin: "Encephalon", system: "Nervous", layer: "nervous",
    description: "The brain contains the cerebral hemispheres, diencephalon, brainstem and cerebellum; the imported source mesh set focuses on labeled regions rather than a complete whole-brain shell.",
    clinical: "Localize findings by correlating the affected region with motor, sensory, language, visual and autonomic pathways.",
    connections: ["skull", "spinal-cord"],
  },
  kidney: {
    id: "kidney", name: "Kidney", latin: "Ren", system: "Visceral", layer: "organs",
    description: "Paired retroperitoneal organs that filter plasma and regulate fluid balance, electrolytes, acid-base status and endocrine signaling.",
    bloodSupply: "Renal arteries arise from the abdominal aorta; renal veins drain to the inferior vena cava.",
    landmarks: "The renal hilum transmits the renal vessels, renal pelvis and nerves; the right kidney is usually lower than the left.",
    clinical: "Renal calculi may obstruct the ureter and cause colicky flank pain; correlate imaging with the collecting system.",
    connections: ["aorta", "vena-cava", "adrenal-gland"],
  },
  heart: {
    id: "heart", name: "Heart", latin: "Cor", system: "Visceral", layer: "organs",
    description: "The NIH Human Reference Atlas model separates the atria, ventricles, interventricular septum, valve leaflets and papillary muscles. Great vessels, coronary arteries and the pericardium are not represented in this mesh set.",
    innervation: "Sympathetic cardiac fibers arise chiefly from upper thoracic spinal levels (approximately T1–T5); parasympathetic supply is carried by the vagus nerves through the cardiac plexus.",
    bloodSupply: "Right and left coronary arteries arise from the aortic sinuses. Cardiac venous return is mainly through the coronary sinus to the right atrium.",
    landmarks: "Identify the right and left atria and ventricles, interventricular septum, tricuspid and mitral valves, and pulmonary and aortic valves.",
    clinical: "Valve disease and septal defects are localized by chamber and valve. This is a normal reference model, not a pathology-specific model.",
    connections: ["aorta", "vena-cava", "pulmonary-artery"],
  },
  lung: {
    id: "lung", name: "Lungs", latin: "Pulmones", system: "Visceral", layer: "organs",
    description: "The NIH Human Reference Atlas model includes right and left lung lobes, bronchopulmonary segments, hila and intrapulmonary bronchi. The source explicitly excludes the larynx, trachea and main bronchi.",
    innervation: "Parasympathetic fibers travel with the vagus nerves; sympathetic fibers arise from upper thoracic sympathetic pathways. Both contribute to the pulmonary plexuses.",
    bloodSupply: "Pulmonary arteries carry deoxygenated blood for gas exchange; bronchial arteries provide nutritive supply. Pulmonary veins return oxygenated blood to the left atrium.",
    landmarks: "The right lung has superior, middle and inferior lobes; the left has superior and inferior lobes with a cardiac notch. Fissures, hila and bronchopulmonary segments are key landmarks.",
    clinical: "Segmental anatomy guides localization of infection, atelectasis and resection planning. The model omits the central airway structures listed above.",
    connections: ["trachea", "pulmonary-artery", "heart"],
  },
  liver: {
    id: "liver", name: "Liver", latin: "Hepar", system: "Visceral", layer: "organs",
    description: "The NIH Human Reference Atlas model represents hepatic lobes and segments together with selected surfaces, impressions, ligaments and the porta hepatis.",
    innervation: "The hepatic plexus carries sympathetic fibers from the celiac plexus and parasympathetic fibers from the vagal trunks.",
    bloodSupply: "Dual inflow comes from the hepatic artery and hepatic portal vein. Hepatic veins drain directly to the inferior vena cava.",
    landmarks: "Review the right and left lobes, caudate and quadrate regions, porta hepatis, diaphragmatic and visceral surfaces, and ligamentous attachments.",
    clinical: "Couinaud segmental anatomy supports imaging and surgical localization. The portal triad enters at the porta hepatis; hepatic venous drainage follows a separate route.",
    connections: ["aorta", "portal-vein", "vena-cava", "gallbladder"],
  },
  "adrenal-gland": {
    id: "adrenal-gland", name: "Adrenal gland", latin: "Glandula suprarenalis", system: "Visceral", layer: "organs",
    description: "Paired endocrine glands above the kidneys; the cortex produces steroid hormones and the medulla catecholamines.",
    bloodSupply: "Superior, middle and inferior suprarenal arteries; venous drainage is asymmetric, with the right vein entering the inferior vena cava.",
    clinical: "Adrenal lesions may alter cortisol, aldosterone or catecholamine production; interpret imaging with endocrine testing.",
    connections: ["kidney", "aorta", "vena-cava"],
  },
  stomach: {
    id: "stomach", name: "Stomach", latin: "Gaster", system: "Visceral", layer: "organs",
    description: "A muscular foregut organ that stores food and begins mechanical and chemical digestion before emptying into the duodenum.",
    landmarks: "The cardia, fundus, body, pyloric antrum and pylorus define its major regions; the lesser and greater curvatures anchor peritoneal attachments.",
    clinical: "Ulcer disease and gastric outlet obstruction are evaluated in relation to the pylorus and adjacent structures.",
    connections: ["spleen", "pancreas", "esophagus"],
  },
  pancreas: {
    id: "pancreas", name: "Pancreas", latin: "Pancreas", system: "Visceral", layer: "organs",
    description: "A predominantly retroperitoneal gland with exocrine digestive and endocrine glucose-regulating functions; its tail approaches the splenic hilum.",
    bloodSupply: "Branches of the splenic artery supply the body and tail; pancreaticoduodenal arcades supply the head.",
    clinical: "Acute pancreatitis can produce severe epigastric pain radiating to the back; correlate with enzymes and imaging.",
    connections: ["stomach", "spleen"],
  },
  spleen: {
    id: "spleen", name: "Spleen", latin: "Lien", system: "Visceral", layer: "organs",
    description: "An intraperitoneal lymphoid organ in the left upper quadrant that filters blood and supports immune responses.",
    landmarks: "The diaphragmatic surface lies deep to ribs 9–11; the visceral surface relates to the stomach, left kidney and pancreatic tail.",
    bloodSupply: "The splenic artery, a branch of the celiac trunk, enters at the hilum.",
    clinical: "Blunt trauma can rupture the spleen and cause life-threatening intraperitoneal hemorrhage.",
    connections: ["stomach", "pancreas"],
  },
  gallbladder: {
    id: "gallbladder", name: "Gallbladder", latin: "Vesica biliaris", system: "Visceral", layer: "organs",
    description: "A small reservoir on the visceral surface of the liver that concentrates and releases bile through the cystic duct.",
    landmarks: "The fundus, body and neck continue into the cystic duct, which joins the common hepatic duct.",
    clinical: "Gallstones can obstruct the cystic or common bile duct; biliary anatomy varies and must be identified carefully in surgery.",
    connections: ["stomach"],
  },
  "urinary-bladder": {
    id: "urinary-bladder", name: "Urinary bladder", latin: "Vesica urinaria", system: "Visceral", layer: "organs",
    description: "A distensible pelvic hollow organ that stores urine; the detrusor muscle contracts during voiding.",
    landmarks: "The apex, body, fundus and neck surround the trigone, whose ureteric and urethral openings are relatively fixed.",
    clinical: "Bladder distension, outlet obstruction and urinary retention are assessed with examination and imaging.",
    connections: ["pelvis"],
  },
  esophagus: {
    id: "esophagus", name: "Esophagus", latin: "Oesophagus", system: "Visceral", layer: "organs",
    description: "A muscular conduit that transports swallowed material from the pharynx to the stomach by peristalsis.",
    landmarks: "It passes through the neck and posterior mediastinum, then traverses the diaphragm at the esophageal hiatus.",
    clinical: "Dysphagia and reflux symptoms are interpreted alongside the esophageal sphincters and normal constrictions.",
    connections: ["stomach"],
  },
  trachea: {
    id: "trachea", name: "Trachea", latin: "Trachea", system: "Visceral", layer: "organs",
    description: "A conducting airway supported by C-shaped hyaline cartilage rings, extending from the larynx to the main bronchi.",
    landmarks: "Begins near C6 and bifurcates at the carina around the sternal angle (T4/T5), with positional variation.",
    clinical: "The carina is a key bronchoscopic landmark; tracheal deviation can accompany mediastinal or volume changes.",
    connections: ["sternum", "aorta"],
  },
  tongue: {
    id: "tongue", name: "Tongue", latin: "Lingua", system: "Visceral", layer: "organs",
    description: "A muscular oral organ for taste, bolus manipulation, swallowing and speech; intrinsic muscles alter shape and extrinsic muscles move it.",
    innervation: "Motor supply is primarily via the hypoglossal nerve (CN XII); palatoglossus is supplied by the vagus nerve. Sensory and taste supply vary by region.",
    bloodSupply: "The lingual artery, a branch of the external carotid artery.",
    clinical: "On protrusion, unilateral hypoglossal weakness typically deviates the tongue toward the affected side.",
    connections: ["skull"],
  },
  "small-intestine": {
    id: "small-intestine", name: "Small intestine", latin: "Intestinum tenue", system: "Visceral", layer: "organs",
    description: "The duodenum, jejunum and ileum provide most digestion and nutrient absorption; the mesentery carries vessels, lymphatics and nerves.",
    bloodSupply: "The superior mesenteric artery supplies most of the small intestine; the proximal duodenum also receives celiac-system branches.",
    clinical: "The ileocecal junction and mesenteric root are useful landmarks when interpreting obstruction or ischemia.",
    connections: ["stomach", "pancreas"],
  },
  "large-intestine": {
    id: "large-intestine", name: "Large intestine", latin: "Intestinum crassum", system: "Visceral", layer: "organs",
    description: "The cecum, colon, rectum and anal canal absorb water and electrolytes and form and store feces.",
    landmarks: "The taeniae coli, haustra and appendices epiploicae distinguish the colon; the rectum lacks these features.",
    clinical: "The colon's arterial territories meet at watershed regions that are vulnerable during reduced perfusion.",
    connections: ["small-intestine", "aorta"],
  },
};

export interface ModelPart {
  id: string;
  layer: LayerId;
  shape: "sphere" | "cylinder" | "torus";
  position: Vec3;
  scale?: Vec3;
  start?: Vec3;
  end?: Vec3;
  radius?: number;
  color: string;
  opacity?: number;
}

const bone = "#d4cfbd";
const muscle = "#a95753";
const artery = "#c65354";
const vein = "#557f9b";
const nerve = "#e7bd69";

const segment = (id: string, start: Vec3, end: Vec3, radius: number, color: string, layer: LayerId): ModelPart => ({
  id, layer, shape: "cylinder", position: [0, 0, 0], start, end, radius, color,
});
const ball = (id: string, position: Vec3, scale: Vec3, color: string, layer: LayerId): ModelPart => ({
  id, layer, shape: "sphere", position, scale, color,
});

export const modelParts: ModelPart[] = [
  ball("skull", [0, 3.42, 0], [0.48, 0.59, 0.4], bone, "skeletal"),
  ...Array.from({ length: 7 }, (_, i) => ball("cervical-spine", [0, 2.76 - i * 0.12, -0.02], [0.14, 0.075, 0.15], bone, "skeletal")),
  ...Array.from({ length: 12 }, (_, i) => ball("thoracic-spine", [0, 1.96 - i * 0.115, -0.04], [0.19 - i * 0.003, 0.075, 0.17], bone, "skeletal")),
  ...Array.from({ length: 5 }, (_, i) => ball("lumbar-spine", [0, 0.76 - i * 0.13, -0.04], [0.22, 0.085, 0.18], bone, "skeletal")),
  ...Array.from({ length: 7 }, (_, i) => ({
    id: "ribs", layer: "skeletal" as const, shape: "torus" as const, position: [0, 2.02 - i * 0.16, -0.02] as Vec3,
    scale: [0.77 - i * 0.025, 0.25, 0.56] as Vec3, radius: 0.73, color: bone,
  })),
  segment("sternum", [0, 2.28, 0.43], [0, 1.1, 0.42], 0.095, bone, "skeletal"),
  ball("pelvis", [0, 0.52, -0.01], [0.69, 0.34, 0.3], bone, "skeletal"),
  ...([-1, 1] as const).flatMap((side) => {
    const s = side;
    return [
      segment("humerus", [s * 0.77, 2.32, 0], [s * 0.93, 1.42, 0], 0.105, bone, "skeletal"),
      segment("ulna", [s * 0.93, 1.42, 0], [s * 1.01, 0.53, 0], 0.065, bone, "skeletal"),
      segment("radius", [s * 1.04, 1.4, 0.035], [s * 1.12, 0.53, 0.035], 0.058, bone, "skeletal"),
      segment("femur", [s * 0.34, 0.4, 0], [s * 0.43, -0.72, 0], 0.145, bone, "skeletal"),
      segment("tibia", [s * 0.43, -0.76, 0], [s * 0.47, -1.84, 0], 0.09, bone, "skeletal"),
      ball("deltoid", [s * 0.79, 2.32, 0.06], [0.28, 0.31, 0.28], muscle, "muscle"),
      segment("biceps-brachii", [s * 0.82, 2.1, 0.16], [s * 0.95, 1.53, 0.15], 0.12, muscle, "muscle"),
      segment("quadriceps", [s * 0.32, 0.22, 0.18], [s * 0.43, -0.62, 0.17], 0.17, muscle, "muscle"),
      ball("gastrocnemius", [s * 0.45, -1.23, -0.04], [0.16, 0.38, 0.19], muscle, "muscle"),
      segment("femoral-artery", [s * 0.16, 0.52, 0.2], [s * 0.38, -1.48, 0.2], 0.035, artery, "vascular"),
      segment("femoral-vein", [s * 0.1, 0.52, 0.15], [s * 0.32, -1.48, 0.15], 0.032, vein, "vascular"),
      segment("sciatic-nerve", [s * 0.18, 0.48, -0.17], [s * 0.45, -1.15, -0.16], 0.035, nerve, "nervous"),
      segment("femoral-nerve", [s * 0.25, 0.52, 0.26], [s * 0.43, -0.4, 0.24], 0.03, nerve, "nervous"),
      segment("brachial-artery", [s * 0.61, 2.3, 0.14], [s * 0.9, 0.8, 0.15], 0.03, artery, "vascular"),
      segment("brachial-vein", [s * 0.56, 2.28, 0.1], [s * 0.84, 0.8, 0.1], 0.027, vein, "vascular"),
      segment("axillary-artery", [s * 0.43, 2.51, 0.14], [s * 0.68, 2.17, 0.15], 0.035, artery, "vascular"),
      segment("radial-artery", [s * 0.98, 1.34, 0.15], [s * 1.09, 0.58, 0.15], 0.018, artery, "vascular"),
      segment("median-nerve", [s * 0.67, 2.2, 0.18], [s * 0.99, 0.62, 0.18], 0.026, nerve, "nervous"),
      segment("radial-nerve", [s * 0.72, 2.16, -0.15], [s * 1.02, 0.72, -0.12], 0.026, nerve, "nervous"),
      segment("ulnar-nerve", [s * 0.66, 2.17, -0.17], [s * 1.05, 0.58, -0.16], 0.026, nerve, "nervous"),
    ];
  }),
  ball("pectoralis-major", [0, 1.99, 0.43], [0.66, 0.3, 0.16], muscle, "muscle"),
  ball("rectus-abdominis", [0, 1.22, 0.33], [0.31, 0.48, 0.1], muscle, "muscle"),
  segment("aorta", [0, 2.12, 0.19], [0, 0.4, 0.19], 0.065, artery, "vascular"),
  segment("vena-cava", [-0.13, 2.12, 0.13], [-0.13, 0.4, 0.13], 0.06, vein, "vascular"),
  ...([-1, 1] as const).flatMap((side) => [
    segment("carotid-artery", [side * 0.13, 2.72, 0.19], [side * 0.16, 3.3, 0.17], 0.035, artery, "vascular"),
    segment("jugular-vein", [side * 0.22, 2.72, 0.13], [side * 0.24, 3.3, 0.13], 0.035, vein, "vascular"),
    segment("brachial-plexus", [side * 0.13, 2.75, -0.02], [side * 0.68, 2.22, 0.02], 0.033, nerve, "nervous"),
  ]),
  segment("spinal-cord", [0, 2.65, -0.13], [0, 0.89, -0.12], 0.07, "#e1c47f", "nervous"),
  ball("skin-shell", [0, 1.35, -0.03], [1.12, 1.49, 0.56], "#a96f68", "skin"),
  ball("skin-shell", [0, 3.4, -0.02], [0.52, 0.63, 0.45], "#a96f68", "skin"),
  ball("skin-shell", [0, 0.5, 0], [0.76, 0.4, 0.4], "#a96f68", "skin"),
  ...([-1, 1] as const).flatMap((side) => [
    ball("skin-shell", [side * 0.8, 1.93, 0], [0.32, 0.9, 0.3], "#a96f68", "skin"),
    ball("skin-shell", [side * 0.38, -0.55, -0.02], [0.31, 0.8, 0.31], "#a96f68", "skin"),
  ]),
  ball("superficial-fascia", [0, 1.36, -0.07], [1.03, 1.4, 0.52], "#a995c6", "fascia"),
  ball("superficial-fascia", [0, 0.51, 0], [0.68, 0.34, 0.36], "#a995c6", "fascia"),
];

export const layerDefaults: Record<LayerId, { visible: boolean; opacity: number }> = {
  skin: { visible: true, opacity: 0.22 },
  fascia: { visible: true, opacity: 0.22 },
  muscle: { visible: true, opacity: 0.92 },
  organs: { visible: true, opacity: 1 },
  vascular: { visible: true, opacity: 1 },
  nervous: { visible: true, opacity: 1 },
  skeletal: { visible: true, opacity: 1 },
};
