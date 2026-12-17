/* XY OS — demo data set. Fixed clock: 11 Dec 2026. */
window.DB = {
  now: "2026-12-11T10:00:00",
  workspace: {
    id: "w1",
    name: "Vega Robotics",
    initials: "VR",
    plan: "Engineering",
    currency: "USD",
    timezone: "Europe/Berlin",
    units: "Metric",
    created: "2026-04-02"
  },

  users: [
    { id: "u1", name: "Aria Chen", role: "OWNER", title: "Head of Engineering", initials: "AC", color: "#3b82f6" },
    { id: "u2", name: "Dev Patel", role: "LEAD", title: "Mechanical Lead", initials: "DP", color: "#8b5cf6" },
    { id: "u3", name: "Maya Ito", role: "MEMBER", title: "Controls Engineer", initials: "MI", color: "#10b981" },
    { id: "u4", name: "Tomas Ruiz", role: "VIEWER", title: "Technical Advisor", initials: "TR", color: "#f59e0b" },
    { id: "u5", name: "Nina Kaur", role: "MEMBER", title: "Electronics Engineer", initials: "NK", color: "#ec4899" },
    { id: "u6", name: "Omar Haddad", role: "MEMBER", title: "Firmware Engineer", initials: "OH", color: "#06b6d4" },
    { id: "u7", name: "Leo Martins", role: "MEMBER", title: "QA Engineer", initials: "LM", color: "#64748b" }
  ],

  projects: [
    {
      id: "p1", name: "Atlas Arm v2", code: "ATL-02", status: "ON TRACK",
      leadId: "u2", start: "2026-09-01", deadline: "2027-02-28", archived: false,
      memberIds: ["u1", "u2", "u3", "u4", "u5"],
      description: "Six-axis manipulator for the mobile platform. v2 focuses on a lighter wrist, a new harmonic drive and a serviceable cable path.",
      objective: "Ship a production-ready arm with 6 kg payload and 1.2 m reach for the Atlas mobile platform."
    },
    {
      id: "p2", name: "Dock Charger", code: "DCK-01", status: "AT RISK",
      leadId: "u2", start: "2026-10-05", deadline: "2026-12-20", archived: false,
      memberIds: ["u2", "u3"],
      description: "Autonomous docking and charging station for the Atlas fleet. Field trial is blocked on the spring-contact supplier.",
      objective: "Validate 400 W charging through the dock across 200 dock cycles."
    },
    {
      id: "p3", name: "Vision Rig", code: "VIS-03", status: "BLOCKED",
      leadId: "u3", start: "2026-08-12", deadline: "2027-01-15", archived: false,
      memberIds: ["u2", "u3", "u4"],
      description: "Stereo camera rig for pick-and-place. Blocked on lens supply and mount stiffness.",
      objective: "Reach 2 mm placement accuracy under factory lighting."
    },
    {
      id: "p4", name: "Field Test Kit", code: "FTK-01", status: "COMPLETED",
      leadId: "u2", start: "2026-05-02", deadline: "2026-10-30", archived: false,
      memberIds: ["u2", "u3", "u5"],
      description: "Portable test kit for customer pilots. Delivered and signed off in October.",
      objective: "Ship 12 kits with a repeatable 30-minute setup."
    },
    {
      id: "p5", name: "Payload Bay", code: "PLB-01", status: "PLANNING",
      leadId: "u2", start: "2026-12-01", deadline: "2027-04-30", archived: false,
      memberIds: ["u2", "u3"],
      description: "Modular payload interface for the v2 platform. Definition phase; interfaces not frozen.",
      objective: "Freeze the mechanical and electrical payload interface by February."
    },
    {
      id: "p6", name: "Thermal Bench", code: "THB-02", status: "AT RISK",
      leadId: "u2", start: "2026-09-15", deadline: "2027-01-30", archived: false,
      memberIds: ["u2", "u5", "u6"],
      description: "Thermal cycling rig for the actuator stack. Chamber fixture is done; instrumentation is behind.",
      objective: "Run 500 thermal cycles across the actuator operating range."
    },
    {
      id: "p7", name: "Gripper Mk1", code: "GRP-01", status: "COMPLETED",
      leadId: "u2", start: "2025-11-01", deadline: "2026-06-30", archived: true,
      memberIds: ["u2", "u3"],
      description: "First-generation parallel gripper. Archived after Mk2 superseded the design.",
      objective: "Prove a 2 kg grasp with a 40 mm stroke."
    }
  ],

  projectMembers: [
    { projectId: "p1", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p1", userId: "u3", role: "PROJECT_MEMBER" },
    { projectId: "p1", userId: "u4", role: "PROJECT_VIEWER" },
    { projectId: "p1", userId: "u5", role: "PROJECT_MEMBER" },
    { projectId: "p2", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p2", userId: "u3", role: "PROJECT_MEMBER" },
    { projectId: "p3", userId: "u3", role: "PROJECT_LEAD" },
    { projectId: "p3", userId: "u2", role: "PROJECT_MEMBER" },
    { projectId: "p3", userId: "u4", role: "PROJECT_VIEWER" },
    { projectId: "p4", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p4", userId: "u3", role: "PROJECT_MEMBER" },
    { projectId: "p4", userId: "u5", role: "PROJECT_MEMBER" },
    { projectId: "p5", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p5", userId: "u3", role: "PROJECT_VIEWER" },
    { projectId: "p6", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p6", userId: "u5", role: "PROJECT_MEMBER" },
    { projectId: "p6", userId: "u6", role: "PROJECT_MEMBER" },
    { projectId: "p7", userId: "u2", role: "PROJECT_LEAD" },
    { projectId: "p7", userId: "u3", role: "PROJECT_MEMBER" }
  ],

  labels: [
    { id: "l1", projectId: "p1", name: "Mechanical", color: "#60a5fa" },
    { id: "l2", projectId: "p1", name: "CAD", color: "#a78bfa" },
    { id: "l3", projectId: "p1", name: "Electronics", color: "#22c55e" },
    { id: "l4", projectId: "p1", name: "Procurement", color: "#f59e0b" },
    { id: "l5", projectId: "p1", name: "Docs", color: "#94a3b8" },
    { id: "l6", projectId: "p1", name: "Test", color: "#06b6d4" },
    { id: "l7", projectId: "p1", name: "Safety", color: "#ef4444" },
    { id: "l8", projectId: "p1", name: "Integration", color: "#8b5cf6" }
  ],

  tasks: [
    { id: "t1", projectId: "p1", title: "Finalise harmonic drive selection", status: "DONE", priority: "HIGH", assignee: "u2", createdBy: "u2", due: "2026-11-20", labels: ["l1"], parentId: null, blockedBy: [], description: "Compare HD-14 and HD-17 on torque density, backlash and lead time. HD-14 selected.", createdAt: "2026-09-04", updatedAt: "2026-11-19" },
    { id: "t2", projectId: "p1", title: "Update arm CAD for v2.1", status: "IN PROGRESS", priority: "HIGH", assignee: "u3", createdBy: "u2", due: "2026-12-18", labels: ["l1", "l2"], parentId: null, blockedBy: [], description: "Revise the wrist and cable path for the new drive. Keep the mounting interface backward compatible.", createdAt: "2026-09-10", updatedAt: "2026-12-11" },
    { id: "t2a", projectId: "p1", title: "Redesign wrist joint", status: "DONE", priority: "MEDIUM", assignee: "u3", createdBy: "u2", due: "2026-12-10", labels: ["l2"], parentId: "t2", blockedBy: [], description: "Reduce wrist mass by 180 g without reducing stiffness.", createdAt: "2026-10-02", updatedAt: "2026-12-09" },
    { id: "t2b", projectId: "p1", title: "Export STEP + drawing pack", status: "TODO", priority: "MEDIUM", assignee: "u3", createdBy: "u2", due: "2026-12-16", labels: ["l2"], parentId: "t2", blockedBy: [], description: "Export the released assembly and generate the drawing pack for the machine shop.", createdAt: "2026-10-02", updatedAt: "2026-12-05" },
    { id: "t3", projectId: "p1", title: "Source 48V bus connectors", status: "BLOCKED", priority: "URGENT", assignee: "u5", createdBy: "u2", due: "2026-12-15", labels: ["l3", "l4"], parentId: null, blockedBy: ["t4"], description: "Lock the connector family and place the pilot order. Blocked until the vendor review closes.", createdAt: "2026-11-06", updatedAt: "2026-12-10" },
    { id: "t4", projectId: "p1", title: "Approve connector vendor", status: "REVIEW", priority: "HIGH", assignee: "u1", createdBy: "u2", due: "2026-12-12", labels: ["l4"], parentId: null, blockedBy: [], description: "Review the two shortlisted vendors against lead time, IP rating and unit cost.", createdAt: "2026-11-06", updatedAt: "2026-12-09" },
    { id: "t5", projectId: "p1", title: "Write calibration procedure", status: "TODO", priority: "MEDIUM", assignee: "u3", createdBy: "u3", due: "2027-01-10", labels: ["l5"], parentId: null, blockedBy: [], description: "Document the zeroing and payload calibration steps for field service.", createdAt: "2026-11-20", updatedAt: "2026-11-20" },
    { id: "t6", projectId: "p1", title: "Bench-test payload envelope", status: "CANCELLED", priority: "LOW", assignee: "u2", createdBy: "u2", due: "2026-12-05", labels: ["l6"], parentId: null, blockedBy: [], description: "Superseded by the safety review scope.", createdAt: "2026-10-20", updatedAt: "2026-12-02" },
    { id: "t7", projectId: "p1", title: "Integrate force-torque sensor", status: "IN PROGRESS", priority: "HIGH", assignee: "u5", createdBy: "u2", due: "2026-12-22", labels: ["l3", "l8"], parentId: null, blockedBy: [], description: "Mount the sensor between the wrist and gripper, route the cable through the new path.", createdAt: "2026-11-12", updatedAt: "2026-12-11" },
    { id: "t8", projectId: "p1", title: "Safety review sign-off", status: "TODO", priority: "URGENT", assignee: "u1", createdBy: "u1", due: "2027-01-05", labels: ["l7"], parentId: null, blockedBy: [], description: "Final risk assessment and sign-off before the pilot build.", createdAt: "2026-11-28", updatedAt: "2026-11-28" },
    { id: "t9", projectId: "p1", title: "Motor mount FEA", status: "DONE", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2026-10-28", labels: ["l1"], parentId: null, blockedBy: [], description: "Static and modal analysis of the motor mount under 3 g load.", createdAt: "2026-09-18", updatedAt: "2026-10-27" },
    { id: "t10", projectId: "p1", title: "Cable routing draft", status: "DONE", priority: "LOW", assignee: "u3", createdBy: "u3", due: "2026-11-05", labels: ["l1"], parentId: null, blockedBy: [], description: "First-pass routing for the shoulder and elbow joints.", createdAt: "2026-10-01", updatedAt: "2026-11-04" },
    { id: "t11", projectId: "p1", title: "Gripper prototype v3", status: "DONE", priority: "HIGH", assignee: "u5", createdBy: "u2", due: "2026-11-18", labels: ["l1"], parentId: null, blockedBy: [], description: "Print and assemble the v3 gripper, test the 40 mm stroke.", createdAt: "2026-10-08", updatedAt: "2026-11-17" },
    { id: "t12", projectId: "p1", title: "Encoder mounting", status: "DONE", priority: "MEDIUM", assignee: "u5", createdBy: "u2", due: "2026-11-24", labels: ["l3"], parentId: null, blockedBy: [], description: "Mount and align the AMT-203 encoders on both output shafts.", createdAt: "2026-10-15", updatedAt: "2026-11-23" },
    { id: "t13", projectId: "p1", title: "Thermal model", status: "DONE", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2026-10-15", labels: ["l1"], parentId: null, blockedBy: [], description: "Steady-state thermal model for continuous duty at 25 °C ambient.", createdAt: "2026-09-22", updatedAt: "2026-10-14" },
    { id: "t14", projectId: "p1", title: "E-stop wiring", status: "DONE", priority: "HIGH", assignee: "u5", createdBy: "u2", due: "2026-11-12", labels: ["l3", "l7"], parentId: null, blockedBy: [], description: "Wire the dual-channel E-stop and verify the safety relay.", createdAt: "2026-09-29", updatedAt: "2026-11-11" },

    { id: "d1", projectId: "p2", title: "Enclosure tooling review", status: "REVIEW", priority: "HIGH", assignee: "u2", createdBy: "u2", due: "2026-12-14", labels: [], parentId: null, blockedBy: [], description: "Review the draft tool with the moulder before cutting steel.", createdAt: "2026-11-18", updatedAt: "2026-12-10" },
    { id: "d2", projectId: "p2", title: "Charging curve characterisation", status: "IN PROGRESS", priority: "HIGH", assignee: "u3", createdBy: "u2", due: "2026-12-19", labels: [], parentId: null, blockedBy: [], description: "Measure the charge profile from 10% to 90% at three temperatures.", createdAt: "2026-11-20", updatedAt: "2026-12-08" },
    { id: "d3", projectId: "p2", title: "Supplier quote — spring contacts", status: "DONE", priority: "MEDIUM", assignee: "u3", createdBy: "u2", due: "2026-12-02", labels: [], parentId: null, blockedBy: [], description: "Collect quotes from three suppliers and compare cycle life.", createdAt: "2026-11-10", updatedAt: "2026-12-01" },
    { id: "d4", projectId: "p2", title: "Thermal soak test", status: "TODO", priority: "HIGH", assignee: "u2", createdBy: "u2", due: "2027-01-08", labels: [], parentId: null, blockedBy: [], description: "Run the dock at 40 °C ambient for 8 hours.", createdAt: "2026-11-25", updatedAt: "2026-11-25" },
    { id: "d5", projectId: "p2", title: "Dock alignment jig", status: "DONE", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2026-11-28", labels: [], parentId: null, blockedBy: [], description: "Design and print the alignment jig for the field trial.", createdAt: "2026-10-28", updatedAt: "2026-11-27" },

    { id: "v1", projectId: "p3", title: "Camera mount stiffness", status: "BLOCKED", priority: "HIGH", assignee: "u3", createdBy: "u3", due: "2026-12-13", labels: [], parentId: null, blockedBy: ["v2"], description: "Stiffen the stereo bar to remove the 0.4 mm vibration at 30 Hz.", createdAt: "2026-11-05", updatedAt: "2026-12-09" },
    { id: "v2", projectId: "p3", title: "Replace lens supplier", status: "REVIEW", priority: "URGENT", assignee: "u2", createdBy: "u3", due: "2026-12-10", labels: [], parentId: null, blockedBy: [], description: "Second-source the 16 mm lens after the first supplier slipped eight weeks.", createdAt: "2026-11-12", updatedAt: "2026-12-10" },
    { id: "v3", projectId: "p3", title: "Calibration target board", status: "DONE", priority: "MEDIUM", assignee: "u3", createdBy: "u3", due: "2026-11-30", labels: [], parentId: null, blockedBy: [], description: "Print and validate the charuco target board.", createdAt: "2026-10-18", updatedAt: "2026-11-29" },
    { id: "v4", projectId: "p3", title: "Stereo sync firmware", status: "IN PROGRESS", priority: "HIGH", assignee: "u3", createdBy: "u3", due: "2027-01-09", labels: [], parentId: null, blockedBy: [], description: "Hardware trigger sync between the two cameras at 60 fps.", createdAt: "2026-11-14", updatedAt: "2026-12-07" },
    { id: "v5", projectId: "p3", title: "Lighting rig brackets", status: "TODO", priority: "LOW", assignee: "u2", createdBy: "u3", due: "2027-01-20", labels: [], parentId: null, blockedBy: [], description: "Design brackets for the diffuse ring light.", createdAt: "2026-11-22", updatedAt: "2026-11-22" },
    { id: "v6", projectId: "p3", title: "Field-of-view test", status: "TODO", priority: "MEDIUM", assignee: "u3", createdBy: "u3", due: "2027-01-25", labels: [], parentId: null, blockedBy: [], description: "Measure the usable FOV at 0.6 m and 1.2 m working distance.", createdAt: "2026-11-22", updatedAt: "2026-11-22" },

    { id: "f1", projectId: "p4", title: "Ship case foam", status: "DONE", priority: "LOW", assignee: "u2", createdBy: "u2", due: "2026-09-15", labels: [], parentId: null, blockedBy: [], description: "Cut foam inserts for 12 kits.", createdAt: "2026-08-20", updatedAt: "2026-09-14" },
    { id: "f2", projectId: "p4", title: "Setup checklist", status: "DONE", priority: "MEDIUM", assignee: "u3", createdBy: "u3", due: "2026-09-28", labels: [], parentId: null, blockedBy: [], description: "Write the 30-minute setup checklist.", createdAt: "2026-08-26", updatedAt: "2026-09-27" },
    { id: "f3", projectId: "p4", title: "Customer sign-off", status: "DONE", priority: "HIGH", assignee: "u2", createdBy: "u2", due: "2026-10-30", labels: [], parentId: null, blockedBy: [], description: "Collect sign-off from the three pilot customers.", createdAt: "2026-09-30", updatedAt: "2026-10-29" },
    { id: "f4", projectId: "p4", title: "Spare parts kit", status: "DONE", priority: "LOW", assignee: "u5", createdBy: "u5", due: "2026-10-10", labels: [], parentId: null, blockedBy: [], description: "Pack one spare of each wear item per kit.", createdAt: "2026-09-12", updatedAt: "2026-10-09" },

    { id: "b1", projectId: "p5", title: "Define payload interfaces", status: "TODO", priority: "HIGH", assignee: "u2", createdBy: "u2", due: "2027-01-30", labels: [], parentId: null, blockedBy: [], description: "Draft the mechanical, power and data interface for the payload bay.", createdAt: "2026-12-01", updatedAt: "2026-12-01" },
    { id: "b2", projectId: "p5", title: "Payload mass budget", status: "TODO", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2027-02-10", labels: [], parentId: null, blockedBy: [], description: "Allocate the 6 kg payload budget across the bay, harness and sensors.", createdAt: "2026-12-02", updatedAt: "2026-12-02" },

    { id: "h1", projectId: "p6", title: "Chamber fixture", status: "DONE", priority: "MEDIUM", assignee: "u5", createdBy: "u2", due: "2026-10-20", labels: [], parentId: null, blockedBy: [], description: "Machine the fixture for the actuator stack.", createdAt: "2026-09-20", updatedAt: "2026-10-19" },
    { id: "h2", projectId: "p6", title: "Thermal cycling run", status: "IN PROGRESS", priority: "HIGH", assignee: "u5", createdBy: "u2", due: "2027-01-15", labels: [], parentId: null, blockedBy: [], description: "Run cycles 120–300 and log the drift.", createdAt: "2026-11-01", updatedAt: "2026-12-06" },
    { id: "h3", projectId: "p6", title: "DAQ calibration", status: "REVIEW", priority: "HIGH", assignee: "u6", createdBy: "u2", due: "2026-12-16", labels: [], parentId: null, blockedBy: [], description: "Calibrate the 16 thermocouple channels against the reference.", createdAt: "2026-11-10", updatedAt: "2026-12-09" },
    { id: "h4", projectId: "p6", title: "Insulation audit", status: "DONE", priority: "LOW", assignee: "u6", createdBy: "u2", due: "2026-11-30", labels: [], parentId: null, blockedBy: [], description: "Check the chamber door seal and cable feedthrough.", createdAt: "2026-10-15", updatedAt: "2026-11-29" },
    { id: "h5", projectId: "p6", title: "Report draft", status: "TODO", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2027-01-28", labels: [], parentId: null, blockedBy: [], description: "Draft the thermal report for the design review.", createdAt: "2026-12-02", updatedAt: "2026-12-02" },

    { id: "g1", projectId: "p7", title: "Gripper concept", status: "DONE", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2026-01-15", labels: [], parentId: null, blockedBy: [], description: "Concept selection for the parallel gripper.", createdAt: "2025-11-10", updatedAt: "2026-01-14" },
    { id: "g2", projectId: "p7", title: "Grasp test", status: "DONE", priority: "HIGH", assignee: "u3", createdBy: "u2", due: "2026-03-20", labels: [], parentId: null, blockedBy: [], description: "Test 2 kg grasp across five object shapes.", createdAt: "2026-02-01", updatedAt: "2026-03-19" },
    { id: "g3", projectId: "p7", title: "Design freeze", status: "DONE", priority: "MEDIUM", assignee: "u2", createdBy: "u2", due: "2026-06-30", labels: [], parentId: null, blockedBy: [], description: "Freeze Mk1 and hand over to Mk2.", createdAt: "2026-05-20", updatedAt: "2026-06-29" }
  ],

  comments: {
    t2: [
      { id: "c1", authorId: "u2", text: "Wrist joint geometry is final — see revision 6 of the assembly guide.", at: "2026-12-11T08:12:00" },
      { id: "c2", authorId: "u3", text: "Updated the STEP export. Ready for review once the drawing pack is out.", at: "2026-12-11T09:40:00" }
    ],
    t3: [
      { id: "c3", authorId: "u5", text: "Vendor confirmed a 6-week lead time on the 48V connectors.", at: "2026-12-10T14:20:00" },
      { id: "c4", authorId: "u1", text: "Hold the PO until the vendor review closes on Friday.", at: "2026-12-10T16:05:00" }
    ],
    t8: [
      { id: "c5", authorId: "u1", text: "Need the risk assessment attached before sign-off.", at: "2026-12-09T11:30:00" }
    ],
    d2: [
      { id: "c6", authorId: "u3", text: "90% at 40 °C is holding. Re-running at 0 °C tomorrow.", at: "2026-12-08T17:10:00" }
    ]
  },

  bom: [
    { id: "b1", projectId: "p1", part: "Harmonic drive HD-14", manufacturer: "Harmonic Drive", partNumber: "HD14-100", qty: 1, unit: "pcs", price: 1480.0, supplierId: "s1", status: "RECEIVED" },
    { id: "b2", projectId: "p1", part: "BLDC motor 48V", manufacturer: "Maxon", partNumber: "EC-i-40", qty: 2, unit: "pcs", price: 620.0, supplierId: "s2", status: "ORDERED" },
    { id: "b3", projectId: "p1", part: "Carbon tube 30 mm", manufacturer: "Rock West", partNumber: "CT-30-2", qty: 4, unit: "m", price: 95.0, supplierId: "s3", status: "NEEDED" },
    { id: "b4", projectId: "p1", part: "Encoder kit", manufacturer: "CUI Devices", partNumber: "AMT-203", qty: 2, unit: "pcs", price: 48.5, supplierId: "s2", status: "RECEIVED" },
    { id: "b5", projectId: "p1", part: "Fastener set M4", manufacturer: "Misumi", partNumber: "FST-M4-100", qty: 1, unit: "set", price: 32.0, supplierId: "s4", status: "ORDERED" },
    { id: "b6", projectId: "p1", part: "Cable harness 48V", manufacturer: "Lapp", partNumber: "HAR-48V", qty: 3, unit: "pcs", price: 78.0, supplierId: "s4", status: "NEEDED" },
    { id: "b7", projectId: "p2", part: "Dock PCB rev C", manufacturer: "Eurocircuits", partNumber: "DCK-PCB-C", qty: 2, unit: "pcs", price: 210.0, supplierId: "s5", status: "ORDERED" },
    { id: "b8", projectId: "p2", part: "Spring contact", manufacturer: "Würth", partNumber: "SPC-8A", qty: 8, unit: "pcs", price: 12.5, supplierId: "s5", status: "NEEDED" },
    { id: "b9", projectId: "p2", part: "Aluminium plate 6 mm", manufacturer: "Rock West", partNumber: "AL-6061-6", qty: 1, unit: "pcs", price: 86.0, supplierId: "s3", status: "RECEIVED" },
    { id: "b10", projectId: "p2", part: "Silicone gasket", manufacturer: "Misumi", partNumber: "GSK-120", qty: 2, unit: "pcs", price: 14.0, supplierId: "s4", status: "NEEDED" },
    { id: "b11", projectId: "p3", part: "Global shutter camera", manufacturer: "IDS Imaging", partNumber: "UI-3060CP", qty: 2, unit: "pcs", price: 340.0, supplierId: "s6", status: "RECEIVED" },
    { id: "b12", projectId: "p3", part: "Lens 16 mm", manufacturer: "IDS Imaging", partNumber: "LN-16-C", qty: 2, unit: "pcs", price: 190.0, supplierId: "s6", status: "ORDERED" },
    { id: "b13", projectId: "p3", part: "Sync cable", manufacturer: "Misumi", partNumber: "SYN-2M", qty: 2, unit: "pcs", price: 22.0, supplierId: "s4", status: "NEEDED" }
  ],

  suppliers: [
    { id: "s1", name: "Harmonic Drive LLC", contact: "M. Berger", email: "sales@harmonicdrive.example", category: "Drives" },
    { id: "s2", name: "Maxon Motor", contact: "K. Weber", email: "kd@maxon.example", category: "Motors" },
    { id: "s3", name: "Rock West Composites", contact: "J. Hall", email: "orders@rockwest.example", category: "Composites" },
    { id: "s4", name: "Misumi", contact: "Support", email: "eu@misumi.example", category: "Mechanical" },
    { id: "s5", name: "Würth Elektronik", contact: "L. Novak", email: "we@wurth.example", category: "Electronics" },
    { id: "s6", name: "IDS Imaging", contact: "S. Braun", email: "sales@ids.example", category: "Vision" }
  ],

  docs: [
    {
      id: "doc1", projectId: "p1", title: "Atlas Arm v2 — Assembly Guide", version: 7, updatedBy: "u2", updatedAt: "2026-12-09",
      content: "## Overview\nThe Atlas Arm v2 is a six-axis manipulator built for the Atlas mobile platform. This guide covers the mechanical assembly sequence, torque values and cable routing.\n\n### Before you start\n- Verify the harmonic drive serial against the BOM.\n- Inspect the wrist casting for shipping damage.\n- Stage the M4 fastener kit and the thread-locking compound.\n\n### Assembly sequence\n1. Mount the harmonic drive to the shoulder bracket using the M4 shoulder bolts.\n2. Fit the motor mount and verify the belt tension at 42 Hz.\n3. Route the 48V harness through the elbow before closing the wrist.\n4. Install the encoder and confirm the index pulse before power-on.\n\n> Torque the wrist joint to 8 Nm in a star pattern. Do not reuse the locking washers.\n\n### Cable routing\nKeep the service loop at least 35 mm clear of the joint travel. The new path removes the pinch point identified in the v1 field returns.\n\n```\nshoulder → elbow → wrist → gripper\n```\n\n### Open items\nThe drawing pack export is tracked in ATL-02 and is due on 16 December.",
      revisions: [
        { version: 5, at: "2026-11-18", by: "u2", note: "Added torque values", content: "## Overview\nInitial assembly sequence for the v2 wrist.\n\n### Torque values\n- Wrist joint: 8 Nm\n- Shoulder bolts: 12 Nm" },
        { version: 6, at: "2026-12-02", by: "u3", note: "Updated cable routing", content: "## Overview\nThe Atlas Arm v2 is a six-axis manipulator built for the Atlas mobile platform.\n\n### Assembly sequence\n1. Mount the harmonic drive.\n2. Fit the motor mount.\n3. Route the 48V harness.\n\n### Cable routing\nKeep the service loop at least 35 mm clear of the joint travel." },
        { version: 7, at: "2026-12-09", by: "u2", note: "Final wrist geometry and open items", content: "" }
      ]
    },
    {
      id: "doc2", projectId: "p1", title: "Control Architecture", version: 3, updatedBy: "u3", updatedAt: "2026-12-04",
      content: "## Control stack\nThe arm runs a 1 kHz position loop on the joint controller and a 100 Hz motion planner on the companion computer.\n\n### Layers\n- **Motion planner** — trajectory generation and collision checks.\n- **Joint controller** — position, velocity and current loops.\n- **Safety layer** — dual-channel E-stop and torque limits.\n\n### Interfaces\n- EtherCAT at 1 kHz between the controller and drives.\n- ROS 2 over DDS for the planner.\n\n### Known constraints\nThe force-torque sensor adds 1.8 ms of latency. The integration task is tracking this.",
      revisions: [
        { version: 1, at: "2026-09-20", by: "u3", note: "First draft", content: "## Control stack\nInitial architecture notes." },
        { version: 2, at: "2026-10-30", by: "u3", note: "Added safety layer", content: "## Control stack\nPlanner and joint controller.\n\n### Safety layer\nDual-channel E-stop." },
        { version: 3, at: "2026-12-04", by: "u3", note: "Sensor latency", content: "" }
      ]
    },
    {
      id: "doc3", projectId: "p1", title: "Payload Test Plan", version: 2, updatedBy: "u1", updatedAt: "2026-11-27",
      content: "## Scope\nValidate the 6 kg payload envelope across the operating range.\n\n### Test cases\n1. Static hold at full reach.\n2. 0.5 g dynamic move at 60% speed.\n3. Emergency stop with the payload at 1.2 m.\n\n### Acceptance\nNo permanent deformation and no loss of position accuracy beyond 2 mm.",
      revisions: [
        { version: 1, at: "2026-10-18", by: "u1", note: "Initial plan", content: "## Scope\nValidate the payload envelope." },
        { version: 2, at: "2026-11-27", by: "u1", note: "Added E-stop case", content: "" }
      ]
    },
    {
      id: "doc4", projectId: "p2", title: "Dock Charger — Bring-up Notes", version: 4, updatedBy: "u3", updatedAt: "2026-12-08",
      content: "## Bring-up log\nBench supply set to 54 V, current limit 8 A.\n\n### 8 December\n- Contact resistance measured at 38 mΩ per pad.\n- Charging curve is stable to 90%.\n- Thermal camera shows 46 °C at the contacts after 20 minutes.\n\n### Next\n- Re-run at 0 °C.\n- Fit the revised spring contacts when they arrive.",
      revisions: [
        { version: 2, at: "2026-11-20", by: "u3", note: "First measurements", content: "## Bring-up log\nContact resistance 42 mΩ." },
        { version: 3, at: "2026-12-02", by: "u3", note: "Added thermal data", content: "## Bring-up log\nStable to 85%." },
        { version: 4, at: "2026-12-08", by: "u3", note: "90% and thermal", content: "" }
      ]
    },
    {
      id: "doc5", projectId: "p3", title: "Vision Rig — Calibration Spec", version: 2, updatedBy: "u3", updatedAt: "2026-11-21",
      content: "## Calibration\nUse the 7x5 charuco board at 0.6 m and 1.2 m.\n\n### Procedure\n1. Warm up the cameras for 20 minutes.\n2. Capture 30 poses per distance.\n3. Solve intrinsics and stereo extrinsics.\n4. Verify reprojection error below 0.3 px.\n\n### Open issue\nThe mount resonance at 30 Hz is still under investigation.",
      revisions: [
        { version: 1, at: "2026-10-05", by: "u3", note: "Initial spec", content: "## Calibration\nCharuco board procedure." },
        { version: 2, at: "2026-11-21", by: "u3", note: "Added resonance issue", content: "" }
      ]
    }
  ],

  activity: [
    { id: "a1", projectId: "p1", actorId: "u3", type: "task", text: "moved <b>Update arm CAD for v2.1</b> to In progress", at: "2026-12-11T08:10:00", major: false },
    { id: "a2", projectId: "p1", actorId: "u2", type: "task", text: "assigned <b>Integrate force-torque sensor</b> to Nina Kaur", at: "2026-12-11T06:30:00", major: false },
    { id: "a3", projectId: "p1", actorId: "u1", type: "bom", text: "marked <b>Harmonic drive HD-14</b> as received", at: "2026-12-10T16:40:00", major: false },
    { id: "a4", projectId: "p1", actorId: "u2", type: "doc", text: "updated <b>Assembly Guide</b> to v7", at: "2026-12-09T15:20:00", major: false },
    { id: "a5", projectId: "p1", actorId: "u2", type: "team", text: "added <b>Tomas Ruiz</b> as Project Viewer", at: "2026-12-09T09:05:00", major: false },
    { id: "a6", projectId: "p1", actorId: "u1", type: "project", text: "set <b>Atlas Arm v2</b> to On track", at: "2026-12-08T10:00:00", major: true },
    { id: "a7", projectId: "p2", actorId: "u2", type: "project", text: "set <b>Dock Charger</b> to At risk", at: "2026-12-08T09:10:00", major: true },
    { id: "a8", projectId: "p2", actorId: "u3", type: "doc", text: "updated <b>Bring-up Notes</b> to v4", at: "2026-12-08T17:10:00", major: false },
    { id: "a9", projectId: "p3", actorId: "u3", type: "task", text: "flagged <b>Camera mount stiffness</b> as blocked", at: "2026-12-10T11:45:00", major: false },
    { id: "a10", projectId: "p3", actorId: "u2", type: "team", text: "assigned <b>Maya Ito</b> as Project Lead", at: "2026-12-05T13:00:00", major: true },
    { id: "a11", projectId: "p4", actorId: "u1", type: "project", text: "marked <b>Field Test Kit</b> as completed", at: "2026-12-01T14:30:00", major: true },
    { id: "a12", projectId: "p5", actorId: "u2", type: "project", text: "created <b>Payload Bay</b>", at: "2026-11-29T09:00:00", major: true },
    { id: "a13", projectId: "p6", actorId: "u5", type: "task", text: "moved <b>Thermal cycling run</b> to In progress", at: "2026-12-06T12:15:00", major: false },
    { id: "a14", projectId: null, actorId: "u7", type: "team", text: "requested to join <b>Vega Robotics</b>", at: "2026-12-10T08:20:00", major: true },
    { id: "a15", projectId: null, actorId: "u1", type: "project", text: "updated workspace currency and time zone", at: "2026-12-03T10:00:00", major: true },
    { id: "a16", projectId: null, actorId: "u1", type: "team", text: "changed <b>Omar Haddad</b> to Member", at: "2026-12-02T16:10:00", major: true },
    { id: "a17", projectId: "p2", actorId: "u3", type: "task", text: "moved <b>Enclosure tooling review</b> to Review", at: "2026-12-09T10:30:00", major: false },
    { id: "a18", projectId: "p1", actorId: "u1", type: "task", text: "commented on <b>Safety review sign-off</b>", at: "2026-12-09T11:30:00", major: false },
    { id: "a19", projectId: "p1", actorId: "u5", type: "task", text: "added <b>Encoder mounting</b> to Atlas Arm v2", at: "2026-10-15T09:40:00", major: false },
    { id: "a20", projectId: "p4", actorId: "u3", type: "doc", text: "created <b>Setup checklist</b>", at: "2026-09-27T15:00:00", major: false }
  ],

  notifications: [
    { id: "n1", type: "task", icon: "check", title: "You were assigned “Safety review sign-off”", body: "Atlas Arm v2 · due 5 Jan 2027", at: "2026-12-11T08:00:00", read: false, ownerOnly: false },
    { id: "n2", type: "mention", icon: "message", title: "Dev Patel mentioned you in a comment", body: "“Wrist joint geometry is final…” · Atlas Arm v2", at: "2026-12-11T08:12:00", read: false, ownerOnly: false },
    { id: "n3", type: "join", icon: "users", title: "Leo Martins requested to join", body: "Vega Robotics · awaiting Owner review", at: "2026-12-10T08:20:00", read: false, ownerOnly: true },
    { id: "n4", type: "handover", icon: "arrow", title: "Project Lead handover needs approval", body: "Vision Rig · Maya Ito proposed Dev Patel", at: "2026-12-10T12:00:00", read: false, ownerOnly: true },
    { id: "n5", type: "role", icon: "shield", title: "You are now Project Lead", body: "Vision Rig · set by Aria Chen", at: "2026-12-09T09:30:00", read: true, ownerOnly: false },
    { id: "n6", type: "doc", icon: "file", title: "Assembly Guide updated to v7", body: "Atlas Arm v2 · by Dev Patel", at: "2026-12-09T15:20:00", read: true, ownerOnly: false },
    { id: "n7", type: "deadline", icon: "clock", title: "3 tasks are due this week", body: "Atlas Arm v2", at: "2026-12-11T07:00:00", read: true, ownerOnly: false },
    { id: "n8", type: "team", icon: "users", title: "Tomas Ruiz joined as Viewer", body: "Vega Robotics · approved by Aria Chen", at: "2026-12-07T14:00:00", read: true, ownerOnly: true }
  ]
};
