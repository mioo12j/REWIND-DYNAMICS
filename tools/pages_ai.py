#!/usr/bin/env python3
"""Content for the Artificial Intelligence section. Run: python3 tools/pages_ai.py

Rules for this copy: describe approach and method, never a performance figure,
a customer, a certification or a fielded capability.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_pages import *

UPDATED = "2026-12-22"
HOME = ("Home", BASE)
HUB = ("Artificial Intelligence", BASE + "artificial-intelligence")
A = 'style="color:var(--accent-2)"'
def a(h, t): return f'<a href="{h}" {A}>{t}</a>'

NOTE = sec_note('This page describes engineering approach. Our systems are under <strong style="color:var(--ink-soft)">active '
  'research and development</strong>; nothing has been fielded and we do not publish performance figures. References to public '
  'frameworks are for context and are not claims of certification. Technical detail is shared directly, under appropriate terms — '
  + a("contact", "get in touch") + '.')

def page(slug, title, desc, name, eyebrow, h1, lead, art, sections, faq_h, faq, related, cta, hub=False):
    crumbs = [HOME, (name, None)] if hub else [HOME, HUB, (name, None)]
    html_ = build(slug + ".html", title, desc, crumbs,
        {"eyebrow": eyebrow, "h1": h1, "lead": lead, "art": art},
        sections + [NOTE, sec_faq(faq_h, faq), sec_links(related), cta],
        extra_ld=faq_ld(faq), active="artificial-intelligence")
    open(slug + ".html", "w", encoding="utf-8").write(html_)

def table(eyebrow, h2, head, rows, index):
    th = "".join(f'<th scope="col">{c}</th>' for c in head)
    tr = "".join('<tr><th scope="row">%s</th>%s</tr>' % (r[0], "".join(f"<td>{c}</td>" for c in r[1:])) for r in rows)
    return f'''  <section class="section--tight">
    <div class="container">
      <div class="shead"><div class="shead__l"><p class="eyebrow reveal">{eyebrow}</p>
        <h2 class="h2 reveal" data-d="1">{h2}</h2></div>
        <span class="shead__index reveal" data-d="2">{index}</span></div>
      <div class="tablewrap reveal" tabindex="0" role="region" aria-label="{eyebrow}"><table class="table"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table></div>
    </div>
  </section>'''

# ------------------------------------------------------------------ hub
page("artificial-intelligence",
 "Artificial Intelligence for Defence Autonomy | Rewind Dynamics",
 "How Rewind Dynamics approaches artificial intelligence for defence: machine learning, computer vision, synthetic data, assurance and explainability — running on the platform, with a person in command.",
 "Artificial Intelligence", "Artificial Intelligence", "AI that earns its place.",
 "Artificial intelligence is the part of autonomy everyone talks about and the part hardest to trust. We treat it as engineering: "
 "traceable data, honest testing, limits set by people, and models small enough to run where the work happens.",
 "neural", [
 sec_intro("Our View", "The model is the easy part.", [
  "Training a network that performs well on a benchmark is now routine. Building one that behaves sensibly in rain, in smoke, on a "
  "tired sensor, against something it has never seen, is not. That gap is where defence AI succeeds or fails.",
  "So we spend our effort around the model: on the data that shapes it, the tests that expose it, the software that bounds it, and the "
  "operator who has to decide whether to believe it. AI is one component of a system. It should be as inspectable as any other."], "§ 01 / POSITION"),
 divider(),
 sec_links([
  ("Machine learning", "machine-learning", "How models are trained, compressed, versioned and kept under control."),
  ("Computer vision", "computer-vision", "Turning imagery into detections, tracks and honest confidence."),
  ("Synthetic data", "synthetic-data", "Training on scenes that are rare, dangerous or impossible to collect."),
  ("AI assurance", "ai-assurance", "Test and evaluation: finding out how a model fails before anyone relies on it."),
  ("Explainable AI", "explainable-ai", "Giving an operator a reason, not just a result."),
  ("Human–machine teaming", "human-machine-teaming", "Dividing the work so that authority stays with people."),
  ("Mission software", "mission-software", "The layer that turns intent into bounded, reviewable tasks."),
  ("Edge AI", "edge-ai", "Running all of it on the platform, without a dependable link.")], "Eight parts of one discipline."),
 table("Where AI Fits", "What learns, and what does not.", ("Function", "Typical method", "Why"), [
  ("Recognising objects", "Learned model", "The real world is too varied to describe with hand-written rules."),
  ("Estimating position", "Classical estimation, aided by learned features", "Filters have well-understood error behaviour, which matters more than novelty."),
  ("Planning a route", "Search and optimisation", "The plan can be checked against constraints before it is followed."),
  ("Enforcing limits", "Deterministic code", "A boundary that is only probably respected is not a boundary."),
  ("Consequential decisions", "A person", "Responsibility cannot be delegated to software.")], "§ 02 / BOUNDARIES"),
 sec_values("Principles", "Four rules we hold AI to.", "", [
  ("Traceable", "We should be able to say which data and which version of the code produced any model."),
  ("Tested to failure", "Evaluation looks for the conditions where a model breaks, not the ones where it shines."),
  ("Bounded", "Learned components sit inside limits enforced by software that does not learn."),
  ("Accountable", "A named person authorises consequential action, with the information to decide well.")], "§ 03 / PRINCIPLES")],
 "Questions about defence AI.", [
  ("What is defence AI?", "Defence AI is the use of artificial intelligence, chiefly machine learning, in military and security systems: recognising objects in sensor data, fusing information, navigating, and helping people decide faster. It covers far more than weapons; most of the value lies in perception, logistics and decision support."),
  ("Is AI the same as autonomy?", "No. AI is a set of techniques; autonomy is the ability of a system to pursue a goal with limited supervision. An autonomous system may use very little AI, and a powerful AI model may have no autonomy at all."),
  ("Does Rewind Dynamics let AI make lethal decisions?", "No. Our position is that a person is always in command. Machines carry out bounded tasks; people set the limits, authorise consequential action and remain responsible."),
  ("Why not use large cloud models?", "Because defence platforms cannot assume a connection. Links are jammed, saturated or out of range, so the intelligence a platform depends on has to run on the platform itself.")],
 [("AI, automation or autonomy?", "insight-ai-automation-autonomy", "Three words used interchangeably, and why that causes bad decisions."),
  ("Responsible autonomy", "responsibility", "The commitments that sit above every model we build."),
  ("Technology", "technology", "The architecture these components plug into.")],
 sec_cta("Work With Us", "Evaluating AI<br>for defence?", "Bring us the hard questions about data, failure and control. Those are the conversations we enjoy.",
  ("Contact Us", "contact"), ("Partners", "partners")), hub=True)

# ------------------------------------------------------------------ ML
page("machine-learning",
 "Machine Learning for Autonomous Systems | Rewind Dynamics",
 "How machine learning is developed for autonomous defence systems: data provenance, training, model compression for edge hardware, version control and drift — and why the pipeline matters more than the model.",
 "Machine Learning", "Artificial Intelligence &nbsp;·&nbsp; 01", "Machine learning.",
 "A model is a snapshot of the data and decisions behind it. If you cannot reproduce the snapshot, you cannot explain it, fix it or defend it. "
 "Our approach starts with the pipeline.",
 "neural", [
 sec_intro("The Pipeline", "Reproducible, or it did not happen.", [
  "Machine learning goes wrong quietly. A mislabelled batch, a test image that leaked into training, a preprocessing step that differs "
  "between the lab and the platform: none of them raise an error, and all of them produce a model that looks fine until it matters.",
  "The defence is procedural. Data, code, configuration and results are versioned together so any model can be rebuilt from its record. "
  "It is unglamorous work, and it is what separates a result from a rumour."], "§ 01 / PIPELINE"),
 divider(),
 sec_split("From Data To Device", "Five stages, one record.",
  "Each stage has an exit question. If the answer is unclear, the model goes back, not forward.", [
  ("Curate", "Where did this data come from, are we permitted to use it, and what does it under-represent?"),
  ("Train", "Does the simplest model that could work, work? Complexity has to justify itself."),
  ("Compress", "Pruning, quantisation and distillation change behaviour, so the compressed model is evaluated as a new model."),
  ("Evaluate", "Which conditions make it fail, and does it know that it is failing?"),
  ("Release", "Is this version signed off, reproducible and reversible?")],
  "Model Record", "Versioned", [("Data", "Sources, permissions, known gaps"), ("Code", "Exact commit and configuration"),
  ("Tests", "Results by condition, not one average"), ("Limits", "Where the model must not be used"), ("Owner", "A named engineer")]),
 sec_cards("Methods", "Techniques we care about.", "Chosen for constrained, contested settings, not for leaderboard position.", [
  ("Quantisation", "Representing weights with fewer bits, trading a little precision for large savings in memory, heat and power."),
  ("Distillation", "Teaching a small model to imitate a large one, so capability survives the move to small hardware."),
  ("Self-supervised learning", "Learning structure from unlabelled sensor data, because expert labelling is slow and scarce."),
  ("Out-of-distribution detection", "Recognising inputs unlike anything in training, and raising doubt instead of guessing."),
  ("Domain adaptation", "Closing the gap between where a model was trained and where it is used."),
  ("Uncertainty calibration", "Making a stated 80% mean 80%, so downstream logic and people can rely on it.")], "§ 02 / METHODS")],
 "Questions about machine learning.", [
  ("What makes machine learning for defence different?", "The operating conditions are adversarial, data is scarce and sensitive, compute is limited by weight and power, and errors carry serious consequences. Commercial machine learning rarely faces all four at once."),
  ("What is model quantisation?", "Quantisation stores and computes a neural network's weights at lower numerical precision, for example 8-bit integers in place of 32-bit floating point. It cuts memory and energy use, usually with a small loss of accuracy that has to be measured."),
  ("What is model drift?", "Drift is the gradual loss of performance when real conditions move away from the training data: new seasons, sensors, places or adversary behaviour. It is managed by monitoring, re-evaluation and controlled updates."),
  ("Do models keep learning after deployment?", "Not unsupervised, in our approach. A system that changes itself in use is a system nobody has tested. Lessons are reviewed, retrained offline and released as a new, evaluated version.")],
 [("Synthetic data", "synthetic-data", "What to do when the data you need does not exist."),
  ("AI assurance", "ai-assurance", "How a trained model is challenged before release."),
  ("Edge AI", "edge-ai", "The size, weight and power budget models must fit.")],
 sec_cta("Join Us", "Care about<br>the pipeline?", "We want engineers who think a clean experiment record is a thing of beauty.", ("Open Roles", "careers"), ("AI Overview", "artificial-intelligence")))

# ------------------------------------------------------------------ CV
page("computer-vision",
 "Computer Vision for Drones &amp; Defence | Rewind Dynamics".replace("&amp;", "&"),
 "Computer vision for unmanned systems explained: detection, tracking, segmentation and visual odometry, why small, distant objects are hard, and how a system should behave when the image is not good enough.",
 "Computer Vision", "Artificial Intelligence &nbsp;·&nbsp; 02", "Computer vision.",
 "A camera is light, cheap, passive and rich in information, which is why nearly every unmanned platform carries one. Getting a dependable answer "
 "out of it, from a moving aircraft in bad light, is the difficult bit.",
 "detect", [
 sec_intro("The Problem", "A few pixels, moving.", [
  "From altitude, a vehicle may be a smudge a dozen pixels wide. The platform is vibrating, the background is moving, the sun is in the "
  "wrong place, and the object may be deliberately hidden. This is a long way from the tidy photographs most vision research is built on.",
  "Performance in these conditions comes from combining evidence: across frames, across sensors, and with what the platform already "
  "knows about its own motion. A single confident detection means little. A consistent track means a great deal."], "§ 01 / PROBLEM"),
 divider(),
 sec_cards("Core Tasks", "What vision has to do.", "Each task answers a different question, and each fails in its own way.", [
  ("Detection", "Is there something here, and where? Tuned with care, because missed objects and false alarms have different costs."),
  ("Classification", "What kind of thing is it? The honest answer is sometimes a broad category, not a specific one."),
  ("Tracking", "Is this the same object as a moment ago? Continuity through occlusion is where most systems lose the thread."),
  ("Segmentation", "Which pixels are road, water, vegetation or structure? Useful for route planning and safe landing."),
  ("Visual odometry", "How have I moved? Essential when satellite positioning is jammed or spoofed."),
  ("Change detection", "What is different from last time? Often the most useful question in surveillance.")], "§ 02 / TASKS"),
 sec_split("Honest Vision", "Knowing when not to answer.",
  "The most dangerous vision system is one that is wrong and sure of itself. We design for the opposite.", [
  ("Image quality first", "Blur, glare, fog and lens contamination are assessed before the content is interpreted."),
  ("Confidence that means something", "Scores are calibrated against measured outcomes, not taken at face value."),
  ("Second opinions", "Thermal, radar, acoustic or radio-frequency evidence can confirm or contradict the camera."),
  ("People for identity", "Software can draw attention to an object. Positive identification remains a human judgement.")],
  "Known Difficulties", "Conditions", [("Scale", "Distant objects cover few pixels"), ("Light", "Night, glare, shadow, haze"),
  ("Motion", "Platform and object both moving"), ("Deception", "Camouflage, decoys, clutter"), ("Compute", "Real time on small hardware")], rev=True)],
 "Questions about computer vision.", [
  ("How do drones use computer vision?", "Drones use computer vision to detect and track objects, estimate their own movement without satellite positioning, avoid obstacles, choose landing areas and spot changes between flights. The processing can run on board, so it does not depend on a video link."),
  ("What is the difference between detection and tracking?", "Detection finds objects in a single frame. Tracking links those detections over time so each object keeps a consistent identity, which suppresses false alarms and allows motion to be predicted."),
  ("Why are small objects hard to detect?", "Because they occupy few pixels, there is little texture or shape for a model to use, and compression or motion blur can erase what remains. Combining several frames and sensors helps more than enlarging the image."),
  ("Can computer vision work at night?", "Yes, usually with thermal infrared or low-light sensors. Those images look different from daylight colour, so models must be trained and evaluated on them specifically.")],
 [("Perception", "perception", "How vision fits into a wider picture of the environment."),
  ("Multi-sensor fusion", "sensor-fusion", "What radar, radio-frequency, infrared and acoustic sensing each contribute."),
  ("ISR", "isr", "Where vision meets a real surveillance workload.")],
 sec_cta("Get In Touch", "Working on<br>hard imagery?", "Sensor makers, researchers and evaluators: we would like to compare notes.", ("Contact Us", "contact"), ("Perception", "perception")))

# ------------------------------------------------------------------ synthetic
page("synthetic-data",
 "Synthetic Data & Sim-to-Real for Defence AI | Rewind Dynamics",
 "Synthetic data lets AI train on scenes that are rare, dangerous or impossible to collect. How it is generated, the sim-to-real gap, domain randomisation, and why real data still has the final word.",
 "Synthetic Data", "Artificial Intelligence &nbsp;·&nbsp; 03", "Synthetic data.",
 "The situations a defence system most needs to understand are the ones with the least data. Simulation can fill part of that gap. "
 "The skill lies in knowing which part.",
 "scene", [
 sec_intro("Why Simulate", "You cannot photograph what has not happened.", [
  "Real data is expensive, sensitive and biased towards good weather and quiet days. Rare events stay rare no matter how long you record. "
  "Synthetic scenes can be produced on demand, with perfect labels, in any light, from any angle.",
  "They also carry a trap. A simulator only contains what someone thought to put in it, and a network will happily learn the "
  "simulator's quirks in place of the world's. Synthetic data is a supplement with known limits, and we treat it as one."], "§ 01 / RATIONALE"),
 divider(),
 table("Trade-Offs", "Real, synthetic, or both.", ("", "Real data", "Synthetic data"), [
  ("Truthfulness", "High: includes effects nobody predicted", "Only as good as the simulator"),
  ("Labels", "Slow, costly, sometimes wrong", "Exact and automatic"),
  ("Rare events", "Scarce by definition", "Available on demand"),
  ("Sensitivity", "May be restricted or personal", "Can be made free of sensitive content"),
  ("Best use", "Final evaluation and fine-tuning", "Pre-training, coverage and stress testing")], "§ 02 / TRADE-OFFS"),
 sec_split("Sim-To-Real", "Closing the gap.",
  "The sim-to-real gap is the performance lost when a model leaves the simulator. Several methods shrink it, and none removes it.", [
  ("Domain randomisation", "Vary textures, light, weather and camera properties so widely that reality looks like one more variation."),
  ("Sensor modelling", "Reproduce noise, blur, rolling shutter and compression, not just the scene."),
  ("Mixed training", "Combine synthetic breadth with a smaller, carefully chosen set of real examples."),
  ("Real-only evaluation", "A model trained partly on simulation is judged on data that did not come from it.")],
  "Gap Checklist", "Sim-To-Real", [("Appearance", "Texture, light, atmosphere"), ("Sensor", "Noise, optics, timing"),
  ("Dynamics", "Wind, vibration, latency"), ("Behaviour", "People and vehicles act oddly"), ("Verdict", "Decided on real data")])],
 "Questions about synthetic data.", [
  ("What is synthetic data in AI?", "Synthetic data is artificially generated training or test data, produced by simulation, rendering or generative models instead of being recorded from the real world. It usually arrives with exact labels because the generator knows what it created."),
  ("What is the sim-to-real gap?", "It is the drop in performance when a model or controller developed in simulation is used in reality. It comes from differences in appearance, sensor behaviour, physics and the behaviour of other actors."),
  ("What is domain randomisation?", "A technique that varies simulated conditions such as lighting, texture and camera settings very widely during training, so that the model learns features which hold up when it meets the real world."),
  ("Can synthetic data replace real data?", "Not entirely. It extends coverage and reduces collection cost, but evaluation on real, independent data is still needed before a model can be trusted.")],
 [("Simulation & test".replace("&", "&amp;"), "simulation", "The environment our development runs in."),
  ("Machine learning", "machine-learning", "Where synthetic data enters the pipeline."),
  ("AI assurance", "ai-assurance", "How the result is judged.")],
 sec_cta("Collaborate", "Building<br>better worlds?", "Simulation specialists and research groups are welcome to get in touch.", ("Contact Us", "contact"), ("Partners", "partners")))

# ------------------------------------------------------------------ assurance
page("ai-assurance",
 "AI Assurance: Testing & Evaluating Defence AI | Rewind Dynamics",
 "AI assurance is the evidence that a model can be relied on within stated limits. Test and evaluation for defence AI: operating envelopes, stress testing, adversarial robustness, run-time monitoring and public frameworks.",
 "AI Assurance", "Artificial Intelligence &nbsp;·&nbsp; 04", "AI assurance.",
 "Accuracy is a number. Assurance is an argument: this system, within these limits, behaves this way, and here is the evidence. "
 "We think the second is what a defence user should ask for.",
 "loop", [
 sec_intro("Beyond Accuracy", "One number hides everything.", [
  "A model that is 95% accurate overall might be flawless in daylight and useless at dusk. The average conceals precisely the information an "
  "operator needs. Assurance breaks performance down by condition and asks where the edges are.",
  "Conventional software is verified against a specification. Learned behaviour has no complete specification, so evidence has to be built "
  "differently: a declared operating envelope, structured testing inside it, and monitoring that notices when the system has left it."], "§ 01 / RATIONALE"),
 divider(),
 sec_cards("Evidence", "Six kinds of proof.", "None is sufficient alone. Together they make a case someone else can examine.", [
  ("Operating envelope", "A written statement of the conditions a model is meant for, and those it is not."),
  ("Results by condition", "Performance reported separately for light, weather, range, terrain and sensor state."),
  ("Stress testing", "Pushing past the envelope on purpose to learn how, and how suddenly, performance falls."),
  ("Adversarial testing", "Assuming someone is trying to fool the system, and trying first."),
  ("Run-time monitoring", "Independent checks that notice unfamiliar inputs or implausible outputs during use."),
  ("Regression history", "Proof that fixing one weakness did not quietly introduce another.")], "§ 02 / EVIDENCE"),
 sec_split("Public Frameworks", "Not inventing our own rulebook.",
  "Good public guidance exists. We use it to structure our thinking and to share a vocabulary with evaluators.", [
  ("NIST AI Risk Management Framework", "Organises AI risk work into four functions: govern, map, measure and manage."),
  ("US DoD AI Ethical Principles", "Responsible, equitable, traceable, reliable and governable."),
  ("DoD Directive 3000.09", "Policy on autonomy in weapon systems, requiring appropriate levels of human judgement over the use of force."),
  ("Our own commitments", "Set out on our " + a("responsibility", "responsible autonomy") + " and " + a("quality", "quality") + " pages.")],
  "Assurance Case", "Structure", [("Claim", "What we say is true"), ("Context", "The envelope it applies to"),
  ("Evidence", "Tests, analysis, review"), ("Doubt", "What could make it false"), ("Decision", "Who accepted it, and when")], rev=True)],
 "Questions about AI assurance.", [
  ("What is AI assurance?", "AI assurance is the process of gathering and presenting evidence that an AI system is fit for a stated purpose within stated limits. It combines testing, analysis, documentation, independent review and monitoring in use."),
  ("How do you test an AI model for defence?", "Define the operating envelope, measure performance separately for each important condition, stress the model beyond that envelope, attempt to deceive it, and evaluate the whole system with its operators, not just the model alone."),
  ("What is adversarial robustness?", "The ability of a model to keep working when an opponent deliberately manipulates its inputs, for example with patterned camouflage, decoys or signal interference."),
  ("Is Rewind Dynamics certified against these frameworks?", "We make no claim to certification. We are a research and development company, and we reference public frameworks because they help structure the work.")],
 [("Quality & Assurance".replace("&", "&amp;"), "quality", "The wider discipline this belongs to."),
  ("Seven questions to ask about any AI claim", "insight-evaluating-ai-claims", "A short checklist for evaluators."),
  ("Explainable AI", "explainable-ai", "Evidence an operator can use in the moment.")],
 sec_cta("For Evaluators", "Bring your<br>hardest test.", "If you evaluate autonomous systems, we want to hear how you would try to break one.", ("Contact Us", "contact"), ("Quality", "quality")))

# ------------------------------------------------------------------ XAI
page("explainable-ai",
 "Explainable AI (XAI) in Defence Systems | Rewind Dynamics",
 "Explainable AI helps operators judge whether to trust a machine's output. What explanation means in defence systems, who needs it, the methods available, and where explanations can mislead.",
 "Explainable AI", "Artificial Intelligence &nbsp;·&nbsp; 05", "Explainable AI.",
 "An operator with seconds to decide does not need a lecture on neural networks. They need to know what the system saw, how sure it is, "
 "and what would change its mind.",
 "layers", [
 sec_intro("Purpose", "Explanation is for deciding.", [
  "Much of explainable AI is written for researchers inspecting a model at a desk. In the field the test is different: does the explanation "
  "help a person accept a good recommendation and reject a bad one? If it only makes them feel better, it has failed.",
  "That standard cuts both ways. A persuasive explanation for a wrong answer is worse than none, so we favour explanations that expose "
  "evidence and uncertainty over ones that tell a neat story."], "§ 01 / PURPOSE"),
 divider(),
 table("Audiences", "Different people, different questions.", ("Who", "What they ask", "What helps"), [
  ("Operator", "Should I believe this, now?", "The evidence itself, calibrated confidence, and what is missing"),
  ("Commander", "What are the limits of this system?", "A plain-language operating envelope and known failure modes"),
  ("Engineer", "Why did it do that?", "Replayable logs, model version, intermediate outputs"),
  ("Reviewer", "Was the decision reasonable?", "A time-stamped record of what was shown and who decided")], "§ 02 / AUDIENCES"),
 sec_cards("Methods", "Ways of showing the working.", "", [
  ("Show the evidence", "Present the image region, track history or sensor return behind a conclusion."),
  ("Interpretable by design", "Prefer simpler structures where they do the job, especially close to a decision."),
  ("Feature attribution", "Highlight the inputs that influenced a result. Useful for engineers, easy to over-read."),
  ("Counterfactuals", "Say what would have to differ for the answer to change."),
  ("Stated uncertainty", "Separate “I am unsure” from “I have never seen this before”."),
  ("After-action replay", "Reconstruct the moment exactly, then learn from it. It is where our name comes from.")], "§ 03 / METHODS")],
 "Questions about explainable AI.", [
  ("What is explainable AI?", "Explainable AI, or XAI, is a set of methods that make the behaviour of an AI system understandable to people: what information it used, how confident it is, and why it reached one output and not another."),
  ("Why does explainability matter in defence?", "Because a person stays responsible for the decision. They can only exercise real judgement if they can tell when the system's output deserves trust and when it does not."),
  ("What is automation bias?", "Automation bias is the tendency to accept a machine's suggestion without enough scrutiny, particularly under time pressure. Good interface design counters it by showing uncertainty and evidence, not just a conclusion."),
  ("Can deep neural networks be fully explained?", "Not at present. Attribution methods give partial insight and can mislead. This is why explanation has to be combined with testing, monitoring and firm limits on what a model is permitted to do.")],
 [("Human–machine teaming", "human-machine-teaming", "How explanations fit into shared work."),
  ("Command, not control", "insight-human-command", "What meaningful human authority requires."),
  ("AI assurance", "ai-assurance", "The evidence gathered before use.")],
 sec_cta("Talk To Us", "Tell us what<br>operators need.", "Operators' experience shapes this more than any paper. If you have it, we would value the conversation.", ("Contact Us", "contact"), ("Responsibility", "responsibility")))

# ------------------------------------------------------------------ HMT
page("human-machine-teaming",
 "Human–Machine Teaming in Defence Autonomy | Rewind Dynamics",
 "Human–machine teaming divides work so machines carry the load and people keep authority. Task allocation, trust calibration, operator workload and handover in autonomous defence systems.",
 "Human–Machine Teaming", "Artificial Intelligence &nbsp;·&nbsp; 06", "Human–machine teaming.",
 "The question was never person or machine. It is which parts of a job suit each, how they hand over, and who answers for the result. "
 "The last part is settled: a person does.",
 "team", [
 sec_intro("The Idea", "Fewer screens, better decisions.", [
  "Many unmanned systems need more people than the crewed ones they were meant to relieve: one to fly, one to watch the sensor, one to interpret, "
  "one to report. Autonomy earns its keep when that ratio reverses and one operator can direct several platforms without drowning.",
  "That takes more than capable software. It takes software that knows when to interrupt, when to stay quiet, and how to hand back control "
  "with enough context for the person to use it."], "§ 01 / RATIONALE"),
 divider(),
 table("Division Of Labour", "Who does what.", ("Task", "Machine", "Person"), [
  ("Watching", "Continuous attention, without fatigue", "Decides what is worth watching for"),
  ("Navigating", "Holds course, avoids obstacles", "Sets destination, boundaries and priorities"),
  ("Interpreting", "Flags and organises evidence", "Judges meaning, intent and context"),
  ("Authorising", "Presents options and uncertainty", "Decides, and is accountable"),
  ("Reviewing", "Records everything faithfully", "Learns, and changes the plan")], "§ 02 / ALLOCATION"),
 sec_split("Design Priorities", "What good teaming feels like.",
  "Trust should match capability. Too little and the system goes unused; too much and it goes unquestioned.", [
  ("Intent, not joystick", "Operators express goals and limits. The platform works out the movements."),
  ("Interruptions that matter", "Alerts are ranked and grouped, because attention is the scarcest resource in the loop."),
  ("Graceful handover", "Control returns with a summary of what is happening and how long there is to act."),
  ("Always stoppable", "The means to pause or recall is simple, obvious and independent of the clever parts.")],
  "Operator View", "Teaming", [("Sees", "Status, evidence, confidence"), ("Sets", "Goals, area, limits"), ("Approves", "Consequential action"),
  ("Can always", "Pause, redirect, recall"), ("Afterwards", "Replay and review")])],
 "Questions about human–machine teaming.", [
  ("What is human–machine teaming?", "Human–machine teaming is the design of people and autonomous systems as one working unit, with tasks allocated by strength, shared awareness of the situation and clear lines of authority."),
  ("What is the difference between human-in-the-loop and human-on-the-loop?", "In-the-loop means a person must approve each relevant action before it happens. On-the-loop means the system acts within set limits while a person supervises and can intervene. Which is appropriate depends on the consequence of the action."),
  ("How many drones can one operator control?", "It depends on autonomy, task difficulty and interface design far more than on the aircraft. The useful question is how many decisions per minute the operator faces, and whether each gets proper attention."),
  ("What is trust calibration?", "Matching an operator's trust to a system's real reliability in the current conditions. It is built through training, honest confidence reporting and experience of the system's failures.")],
 [("Responsible autonomy", "responsibility", "Our position on human authority."),
  ("Swarm autonomy", "swarming", "Where one-to-many control becomes unavoidable."),
  ("Mission software", "mission-software", "The tools an operator uses.")],
 sec_cta("Work With Us", "Autonomy that<br>respects the operator.", "If you research, train or evaluate operators, get in touch.", ("Contact Us", "contact"), ("Partners", "partners")))

# ------------------------------------------------------------------ mission software
page("mission-software",
 "Mission Software for Unmanned Systems | Rewind Dynamics",
 "Mission software turns an operator's intent into bounded, reviewable tasks for unmanned systems: planning, supervision, open interfaces and replay. How Rewind Dynamics thinks about the layer above autonomy.",
 "Mission Software", "Artificial Intelligence &nbsp;·&nbsp; 07", "Mission software.",
 "Between a commander's intent and a platform's motors sits a layer that decides whether autonomy is usable. It plans, constrains, displays and records. "
 "When it is done well, nobody notices it.",
 "path", [
 sec_intro("The Layer", "Intent in, bounded tasks out.", [
  "An operator thinks in outcomes: watch that road, tell me if anything stops. A platform thinks in headings and battery percentages. Mission "
  "software translates between them, and makes the translation visible so it can be challenged before anything moves.",
  "It is also where limits live. Areas to stay out of, times to be home, actions that need approval: all of them are set here by a person and "
  "enforced below by code that does not negotiate."], "§ 01 / ROLE"),
 divider(),
 sec_cards("Four Phases", "One tool, before and after.", "The same picture of the mission carries through from planning to review.", [
  ("Plan", "Set objectives, routes, boundaries and contingencies, then rehearse them in simulation."),
  ("Brief", "Show the plan in a form every participant can question."),
  ("Supervise", "Track progress against the plan, surface exceptions, and keep the operator able to intervene."),
  ("Rewind", "Replay the mission from recorded data: what was seen, decided and done.")], "§ 02 / PHASES"),
 sec_split("Architecture", "Built to fit in.",
  "Defence users already have radios, maps and command systems. New software should join them, not demand their replacement.", [
  ("Open interfaces", "Documented boundaries between modules, so parts can be replaced or supplied by others."),
  ("Works offline", "Planning and supervision continue when the network does not."),
  ("Simulation parity", "The same software runs in the simulator and on the platform, so rehearsal means something."),
  ("Secure by default", "Least privilege, signed releases and careful handling of mission data.")],
  "Design Intent", "R&amp;D", [("Input", "Goals and constraints"), ("Output", "Tasks a platform can execute"), ("Limits", "Enforced deterministically"),
  ("Record", "Complete and replayable"), ("Integration", "Modular, documented")], rev=True)],
 "Questions about mission software.", [
  ("What is mission software for drones?", "Software that lets an operator plan, supervise and review tasks for unmanned systems. It sits above flight control and onboard autonomy, turning goals and constraints into tasks the platform can carry out."),
  ("How does mission software differ from an autopilot?", "An autopilot keeps the vehicle stable and follows a path. Mission software decides which path and task serve the objective, tracks progress, and manages limits, exceptions and approvals."),
  ("Why do open interfaces matter?", "They let customers integrate new sensors, platforms and suppliers without replacing the whole system, reduce dependence on one vendor, and make independent testing easier."),
  ("Is this software available today?", "Our work is in research and development. We discuss status and roadmap directly with partners and evaluators.")],
 [("Autonomy", "autonomy", "What happens on the platform once a task is accepted."),
  ("Simulation & test".replace("&", "&amp;"), "simulation", "Where missions are rehearsed."),
  ("Human–machine teaming", "human-machine-teaming", "The person using the tool.")],
 sec_cta("Integrators", "Have a system<br>to connect?", "Primes and integrators: tell us about the interfaces you live with.", ("Contact Us", "contact"), ("Partners", "partners")))

# ------------------------------------------------------------------ articles
def article(fn, *args, **kw):
    open(fn, "w", encoding="utf-8").write(build_article(fn, *args, **kw))

article("insight-ai-automation-autonomy.html",
 "AI vs Automation vs Autonomy: The Difference | Rewind Dynamics",
 "AI, automation and autonomy are used interchangeably, and it causes bad decisions. A plain-English guide to what each word means, how they overlap, and why the distinction matters in defence.",
 "Explainer", UPDATED, "22 December 2026", "AI, automation, autonomy: three different things",
 "The words are used as synonyms in brochures, briefings and headlines. They describe different properties of a machine, and confusing them leads people to buy, fear and regulate the wrong thing.",
 f'''          <h2>Automation follows a script</h2>
          <p>Automation is a machine carrying out a defined sequence without a person performing each step. A washing machine is automated. So is an aircraft holding altitude. The designer anticipated the situation and wrote down the response.</p>
          <p>Its strength is predictability, and its weakness is the same thing. Meet a situation the script does not cover and automation either stops or, worse, carries on.</p>
          <h2>Autonomy pursues a goal</h2>
          <p>Autonomy is about delegation. You give the system an objective and some limits, and it chooses the steps. A platform asked to inspect a bridge, which reroutes around an unexpected crane, is showing autonomy. One flying a stored list of waypoints is not, however advanced it looks.</p>
          <p>Autonomy also comes in degrees and varies by task. A system may navigate on its own and still need permission for everything else. We cover this in {a("autonomy-levels", "levels of autonomy")}.</p>
          <h2>AI is a way of building things</h2>
          <p>Artificial intelligence is a family of techniques, today mostly machine learning, for getting useful behaviour out of data when nobody can write the rules by hand. Recognising a vehicle in a blurred image is a good example. It says nothing about who is in charge.</p>
          <blockquote>Automation is about steps. Autonomy is about goals. AI is about methods.</blockquote>
          <h2>How they combine</h2>
          <ul>
            <li><strong>Automation without AI:</strong> a scheduled patrol route flown on waypoints.</li>
            <li><strong>AI without autonomy:</strong> software that highlights possible objects for an analyst, who decides everything.</li>
            <li><strong>Autonomy with little AI:</strong> a vehicle that plans around obstacles using classical search and a laser scanner.</li>
            <li><strong>Autonomy with AI:</strong> a platform that recognises its surroundings with learned models and plans its own route within set limits.</li>
          </ul>
          <h2>Why the distinction matters</h2>
          <p><strong>For testing.</strong> Automation is checked against its script. AI is evaluated statistically, by condition. Autonomy has to be tested as behaviour, across many situations. Use the wrong method and you gather the wrong evidence.</p>
          <p><strong>For responsibility.</strong> The serious questions about force and accountability concern how much is delegated and under what limits. They are questions about autonomy, and they remain even if no AI is involved.</p>
          <p><strong>For buying.</strong> &ldquo;AI-powered&rdquo; tells a customer almost nothing. Ask what the system decides by itself, within which limits, and what it does when it is unsure.</p>
          <h2>The test we use</h2>
          <p>When a system is described to us, we ask three things. What can it do without being told each step? What was learned from data, and what data? Who can stop it, and how quickly? The answers usually make the label unnecessary.</p>''',
 [("Levels of autonomy", "autonomy-levels", "Why autonomy cannot be reduced to one number."),
  ("Artificial intelligence", "artificial-intelligence", "How we approach the AI part."),
  ("Glossary", "glossary", "Plain-English definitions of the rest.")],
 sec_cta("Keep Reading", "More long-form<br>thinking.", "Perspectives on autonomy, perception and human authority.", ("All Insights", "insights"), ("Contact", "contact")),
 keywords=["AI vs autonomy", "automation vs autonomy", "defence AI", "autonomous systems"], active="newsroom",
 crumb_parent=("Insights", "insights"), art="layers", faq=[
  ("What is the difference between automation and autonomy?", "Automation executes a predefined sequence of steps. Autonomy is given a goal and limits, and selects its own steps to reach that goal as conditions change."),
  ("Can a system be autonomous without AI?", "Yes. Autonomous behaviour can be built with classical planning, control and estimation methods. AI is most useful where rules are hard to write, such as recognising objects in images."),
  ("Is an autopilot autonomous?", "A basic autopilot is automation: it holds a heading or follows stored waypoints. It becomes part of an autonomous system when something above it chooses and changes the route to meet an objective.")])

article("insight-evaluating-ai-claims.html",
 "How to Evaluate Military AI Claims: 7 Questions | Rewind Dynamics",
 "Seven practical questions for evaluating AI claims in defence: what the accuracy figure measured, where the data came from, how the system fails, whether it needs a link, and who stays in command.",
 "Guide", UPDATED, "22 December 2026", "Seven questions to ask about any military AI claim",
 "Impressive demonstrations are easy to stage and hard to interpret. These are the questions we would ask of any supplier, and the ones we expect to be asked ourselves.",
 f'''          <h2>1. Accurate at what, measured how?</h2>
          <p>A single accuracy figure is close to meaningless. Ask which conditions were tested, how many examples each contained, and what the false alarm rate was. A detector that never misses is trivial to build if it is allowed to flag everything.</p>
          <h2>2. Where did the data come from?</h2>
          <p>Ask about sources, permissions and gaps. Then ask whether test data was kept separate, by place and time, from training data. Frames from the same flight in both sets will flatter any model. Our view on artificial training data is in {a("synthetic-data", "synthetic data")}.</p>
          <h2>3. How does it fail?</h2>
          <p>Every system fails. A supplier who can describe the ways is telling you they have looked. Prefer gradual loss of performance that the system reports over sudden failure that it does not.</p>
          <h2>4. Does it know when it is out of its depth?</h2>
          <p>Show it something unrelated to its purpose and see what happens. Confident nonsense is a warning. Stated doubt is a feature, and it needs to have been designed in.</p>
          <blockquote>The most useful sentence a machine can produce is &ldquo;I do not recognise this.&rdquo;</blockquote>
          <h2>5. What happens when the link drops?</h2>
          <p>Ask to see it with the network removed. If essential functions run in a data centre, the capability belongs to the connection, not to the platform. We make that case in {a("insight-edge-intelligence", "thinking at the edge")}.</p>
          <h2>6. Who decides, and what do they see?</h2>
          <p>&ldquo;Human in the loop&rdquo; can mean informed authority or a person pressing a button every four seconds. Ask what information the operator has, how long they get, and what happens if they do nothing.</p>
          <h2>7. Can you inspect, change and leave?</h2>
          <p>Can your own people examine the system, retrain it on your data and replace parts of it? Who owns the improvements? What happens if the supplier disappears? Dependence is a cost, even when it is not on the invoice.</p>
          <h2>Using the list</h2>
          <p>No early-stage system will have perfect answers to all seven, and that includes ours: we are in research and development, and nothing we build has been fielded. What matters is whether the answers are specific, whether they come with evidence, and whether the supplier volunteers the bad ones. Our approach to gathering that evidence is described under {a("ai-assurance", "AI assurance")}.</p>''',
 [("AI assurance", "ai-assurance", "What good evidence looks like."),
  ("Explainable AI", "explainable-ai", "What an operator should be shown."),
  ("Command, not control", "insight-human-command", "Why human in the loop is not enough on its own.")],
 sec_cta("Ask Us", "Put these<br>questions to us.", "We would rather be asked something difficult than something polite.", ("Contact Us", "contact"), ("All Insights", "insights")),
 keywords=["evaluate military AI", "defence AI procurement", "AI test and evaluation", "human in the loop"], active="newsroom",
 crumb_parent=("Insights", "insights"), art="detect")

print("AI section written")
