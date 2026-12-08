-- ============================================================================
-- PUSL2019 Information Management & Retrieval - Coursework (C1)
-- Sample Data Script (DML) - >= 10 Meaningful Records per Table
-- Demo Login Password for all seeded accounts: Password123!
-- ============================================================================

USE ai_freelance_platform;

-- 1. Users (26 accounts: 12 Freelancers, 10 Clients, 2 Admins, 2 Managers)
INSERT INTO users (user_id, email, password_hash, role, account_status) VALUES
(1,  'kavindu.perera@aifreelance.io',    '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(2,  'amaya.silva@aifreelance.io',       '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(3,  'liam.oconnor@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(4,  'priya.nair@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(5,  'ethan.chen@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(6,  'sophia.martinez@aifreelance.io',   '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(7,  'dinesh.jayasuriya@aifreelance.io', '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(8,  'hana.takahashi@aifreelance.io',    '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(9,  'marcus.weber@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(10, 'zara.ahmed@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(11, 'noah.patel@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(12, 'elena.popova@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'suspended'),
(13, 'client@medvision.ai',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(14, 'cto@finpulse.co.uk',               '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(15, 'ops@agrisense.lk',                 '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(16, 'research@plymouth-lab.ac.uk',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(17, 'product@retailiq.io',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(18, 'head.ai@logiflow.de',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(19, 'founder@edugenius.com',            '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(20, 'security@cybervault.sg',           '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(21, 'lead@voicebridge.au',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(22, 'director@greengrid.ca',            '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(23, 'admin@aifreelance.io',             '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'admin',      'active'),
(24, 'compliance@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'admin',      'active'),
(25, 'manager@aifreelance.io',           '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'manager',    'active'),
(26, 'analytics@aifreelance.io',         '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'manager',    'active');

-- 2. Freelancers (12 records)
INSERT INTO freelancers (freelancer_id, user_id, full_name, headline, bio, hourly_rate, experience_years, country, portfolio_url, availability_status) VALUES
(1,  1,  'Kavindu Perera',    'Senior ML & RAG Systems Architect',       'Specialized in production LLM pipelines, vector search, and scikit-learn predictive models.', 65.00, 6, 'Sri Lanka',     'https://github.com/kavindu-ai',    'available'),
(2,  2,  'Amaya Silva',       'Computer Vision & Medical Imaging Lead',  'PhD researcher building YOLO, UNet, and Vision Transformer diagnostics pipelines.',         75.00, 7, 'Sri Lanka',     'https://github.com/amaya-cv',      'available'),
(3,  3,  'Liam O''Connor',    'Generative AI & Fine-Tuning Specialist',  'LoRA/QLoRA fine-tuning of Llama and Mistral models with vLLM inference optimization.',      85.00, 5, 'United Kingdom','https://liamoconnor.dev',          'available'),
(4,  4,  'Priya Nair',        'NLP & Conversational AI Engineer',        'Multilingual transformers, NER, sentiment pipelines, and enterprise knowledge assistants.',   60.00, 5, 'India',         'https://priyanair-nlp.io',         'busy'),
(5,  5,  'Ethan Chen',        'MLOps & Distributed Training Engineer',   'Kubernetes, MLflow, Kubeflow, and Triton Inference Server for high-throughput AI.',         90.00, 8, 'Singapore',     'https://ethanchen.cloud',          'available'),
(6,  6,  'Sophia Martinez',   'Data Analytics & Time-Series Forecaster', 'Demand forecasting, anomaly detection, and interactive BI modeling using XGBoost/Prophet.', 55.00, 4, 'Spain',         'https://sophiamartinez.ai',        'available'),
(7,  7,  'Dinesh Jayasuriya', 'Deep Learning & Edge AI Developer',       'TensorRT, ONNX Runtime, and quantized computer vision deployment on Jetson devices.',      70.00, 6, 'Sri Lanka',     'https://dineshj.tech',             'available'),
(8,  8,  'Hana Takahashi',    'Speech Recognition & Audio AI Specialist','Whisper fine-tuning, speaker diarization, and real-time voice synthesis pipelines.',        80.00, 5, 'Japan',         'https://hanatakahashi.jp',         'busy'),
(9,  9,  'Marcus Weber',      'Reinforcement Learning & Robotics AI',    'PPO/SAC policy optimization and simulation-to-real control systems.',                       95.00, 7, 'Germany',       'https://marcusweber-rl.de',        'available'),
(10, 10, 'Zara Ahmed',        'AI Governance, Fairness & Red-Teaming',   'Bias auditing, EU AI Act compliance frameworks, and adversarial prompt testing.',           72.00, 4, 'UAE',           'https://zaraahmed-ethics.ai',      'available'),
(11, 11, 'Noah Patel',        'Full-Stack GenAI Agent Developer',        'Multi-agent orchestration with LangGraph, tool calling, and FastAPI backends.',             62.00, 3, 'Canada',        'https://noahpatel.dev',            'available'),
(12, 12, 'Elena Popova',      'Classical ML & Fraud Detection Analyst',  'Graph neural networks and gradient boosting for fintech risk scoring.',                     68.00, 5, 'Poland',        'https://elenapopova.ml',           'unavailable');

-- 3. Clients / Organizations (10 records)
INSERT INTO clients (client_id, user_id, contact_name, organization_name, client_type, industry, country, website_url, verified_status) VALUES
(1,  13, 'Dr. Sarah Jenkins',  'MedVision Diagnostics Ltd',   'enterprise', 'Healthcare AI',      'United Kingdom', 'https://medvision.ai',      1),
(2,  14, 'Oliver Brooks',      'FinPulse Analytics UK',       'startup',    'FinTech',            'United Kingdom', 'https://finpulse.co.uk',    1),
(3,  15, 'Ruwan Fernando',     'AgriSense Lanka',             'startup',    'AgriTech',           'Sri Lanka',      'https://agrisense.lk',      1),
(4,  16, 'Prof. Alan Reed',    'Plymouth AI Research Lab',    'academic',   'Higher Education',   'United Kingdom', 'https://plymouth.ac.uk',    1),
(5,  17, 'Maya Lin',           'RetailIQ Commerce',           'enterprise', 'E-Commerce',         'Singapore',      'https://retailiq.io',       1),
(6,  18, 'Lukas Schneider',    'LogiFlow Robotics GmbH',      'enterprise', 'Supply Chain',       'Germany',        'https://logiflow.de',       1),
(7,  19, 'Daniel Carter',      'EduGenius Global',            'startup',    'EdTech',             'United States',  'https://edugenius.com',     1),
(8,  20, 'Wei Tan',            'CyberVault Security',         'enterprise', 'Cybersecurity',      'Singapore',      'https://cybervault.sg',     1),
(9,  21, 'Chloe Bennett',      'VoiceBridge Pty Ltd',         'startup',    'Telecommunications', 'Australia',      'https://voicebridge.au',    0),
(10, 22, 'Claire Tremblay',    'GreenGrid Energy Corp',       'enterprise', 'Clean Energy',       'Canada',         'https://greengrid.ca',      1);

-- 4. AI Categories (10 records)
INSERT INTO ai_categories (category_id, category_name, description) VALUES
(1,  'Machine Learning',           'Supervised, unsupervised, and ensemble predictive modeling.'),
(2,  'Deep Learning',              'Multi-layer neural architectures including CNNs, RNNs, and Transformers.'),
(3,  'Natural Language Processing','Text classification, NER, summarization, and semantic search.'),
(4,  'Computer Vision',            'Object detection, image segmentation, OCR, and visual inspection.'),
(5,  'Generative AI',              'Large Language Models, RAG pipelines, diffusion models, and AI agents.'),
(6,  'Data Analytics',             'Exploratory analytics, forecasting, anomaly detection, and KPI modeling.'),
(7,  'MLOps & Cloud AI',           'Model deployment, CI/CD for ML, monitoring, and GPU serving.'),
(8,  'Reinforcement Learning',     'Sequential decision making, simulation policies, and control agents.'),
(9,  'Speech & Audio AI',          'Automatic speech recognition, TTS synthesis, and audio classification.'),
(10, 'AI Ethics & Governance',     'Bias auditing, explainability (XAI), privacy, and compliance testing.');

-- 5. AI Skills (20 records)
INSERT INTO ai_skills (skill_id, category_id, skill_name, description) VALUES
(1,  1,  'Scikit-Learn',              'Classical ML classification, regression, clustering, and pipelines.'),
(2,  1,  'XGBoost & LightGBM',        'Gradient boosted decision trees for tabular data.'),
(3,  2,  'PyTorch',                   'Deep learning research and production model training.'),
(4,  2,  'TensorFlow & Keras',        'Neural network modeling and SavedModel serving.'),
(5,  3,  'Hugging Face Transformers', 'Pretrained transformer fine-tuning and tokenization.'),
(6,  3,  'spaCy & NLTK',              'Production NLP extraction, POS tagging, and custom NER.'),
(7,  4,  'YOLOv8 / Object Detection', 'Real-time bounding box detection and tracking.'),
(8,  4,  'OpenCV',                    'Image preprocessing, geometric transforms, and video analytics.'),
(9,  5,  'LangChain & LangGraph',     'Agentic workflows, tool use, and retrieval chains.'),
(10, 5,  'RAG & Vector Databases',    'Embeddings, chunking strategies, Qdrant/Pinecone/FAISS.'),
(11, 5,  'LLM Fine-Tuning (LoRA)',    'Parameter-efficient fine-tuning for domain-specific LLMs.'),
(12, 6,  'Time-Series Forecasting',   'Prophet, ARIMA, and temporal fusion forecasting.'),
(13, 6,  'Pandas & SQL Analytics',    'Large-scale feature engineering and analytical querying.'),
(14, 7,  'Docker & Kubernetes ML',    'Containerized GPU inference and scalable microservices.'),
(15, 7,  'MLflow & Experiment Ops',   'Model registry, lineage tracking, and drift monitoring.'),
(16, 7,  'FastAPI ML Serving',        'High-performance async REST endpoints for AI models.'),
(17, 8,  'Stable-Baselines3 / RL',    'PPO, DQN, and custom Gymnasium simulation environments.'),
(18, 9,  'OpenAI Whisper & ASR',      'Multilingual transcription and domain acoustic adaptation.'),
(19, 10, 'SHAP & Explainable AI',     'Feature attribution and transparent model auditing.'),
(20, 10, 'LLM Red-Teaming & Safety',  'Prompt injection testing and guardrail implementation.');

-- 6. Freelancer Skills (36 records - 3 skills per freelancer)
INSERT INTO freelancer_skills (freelancer_id, skill_id, proficiency_level, years_experience) VALUES
(1,  1,  'expert',       6), (1,  9,  'expert',       3), (1,  10, 'expert',       3),
(2,  3,  'expert',       7), (2,  7,  'expert',       5), (2,  8,  'advanced',     6),
(3,  5,  'expert',       5), (3,  11, 'expert',       3), (3,  10, 'advanced',     3),
(4,  5,  'expert',       5), (4,  6,  'expert',       5), (4,  10, 'intermediate', 2),
(5,  14, 'expert',       7), (5,  15, 'expert',       6), (5,  16, 'expert',       5),
(6,  2,  'expert',       4), (6,  12, 'expert',       4), (6,  13, 'expert',       4),
(7,  3,  'advanced',     5), (7,  7,  'expert',       4), (7,  14, 'advanced',     4),
(8,  18, 'expert',       5), (8,  3,  'advanced',     4), (8,  16, 'advanced',     3),
(9,  17, 'expert',       6), (9,  3,  'expert',       6), (9,  8,  'intermediate', 3),
(10, 19, 'expert',       4), (10, 20, 'expert',       3), (10, 1,  'advanced',     4),
(11, 9,  'expert',       3), (11, 10, 'advanced',     3), (11, 16, 'advanced',     3),
(12, 1,  'expert',       5), (12, 2,  'expert',       5), (12, 13, 'advanced',     5);

-- 7. AI Services (14 records)
INSERT INTO ai_services (service_id, freelancer_id, category_id, title, description, base_price, delivery_days, is_active) VALUES
(1,  1,  5, 'Enterprise RAG Knowledge Assistant',       'End-to-end document ingestion, hybrid vector search, and citation-backed Q&A API.', 1800.00, 14, 1),
(2,  1,  1, 'Tabular Churn & Lead Scoring Model',       'Feature engineering, Scikit-Learn/XGBoost training, and FastAPI scoring service.',    950.00,  7, 1),
(3,  2,  4, 'Custom YOLOv8 Defect Detection Pipeline',   'Dataset labeling review, YOLOv8 training, and ONNX export for visual QA.',         1600.00, 12, 1),
(4,  2,  2, 'Medical Image Segmentation Prototype',     'UNet/SegFormer PyTorch pipeline with Dice/IoU evaluation report.',                 2200.00, 16, 1),
(5,  3,  5, 'Domain LLM LoRA Fine-Tuning Package',      'Curate instruction dataset, QLoRA fine-tune open-weights LLM, and benchmark.',      2500.00, 14, 1),
(6,  4,  3, 'Multilingual Sentiment & NER Engine',      'Fine-tuned Hugging Face transformer for entity extraction and sentiment.',          1100.00, 10, 1),
(7,  5,  7, 'Production Kubernetes ML Serving Setup',   'Dockerize model with FastAPI/Triton, MLflow registry, and Prometheus metrics.',    2100.00, 10, 1),
(8,  6,  6, 'Retail Demand & Inventory Forecast Suite', 'Multi-horizon time-series forecasting with confidence intervals and dashboards.',   1250.00,  9, 1),
(9,  7,  4, 'Edge AI Jetson TensorRT Optimization',     'Convert PyTorch vision model to FP16/INT8 TensorRT engine for edge hardware.',     1400.00,  8, 1),
(10, 8,  9, 'Custom Whisper ASR & Diarization API',     'Domain-adapted speech-to-text pipeline with speaker labels and timestamps.',        1750.00, 11, 1),
(11, 9,  8, 'Gymnasium RL Environment & PPO Agent',     'Custom simulation environment design and reward-shaping PPO policy training.',     2600.00, 18, 1),
(12, 10, 10,'AI Fairness & EU AI Act Readiness Audit',  'SHAP explainability report, demographic parity metrics, and risk register.',       1350.00,  7, 1),
(13, 10, 5, 'LLM Guardrails & Red-Teaming Assessment',  'Automated jailbreak/prompt-injection stress test and NeMo/custom guardrails.',     1500.00,  8, 1),
(14, 11, 5, 'Multi-Agent Workflow Automation Bot',      'LangGraph multi-agent system with structured tool calling and web dashboard.',      1450.00, 10, 1);

-- 8. Projects (13 records: inserted initially as 'open', assignments & updates below drive statuses)
INSERT INTO projects (project_id, client_id, category_id, title, description, budget_min, budget_max, deadline_date, project_status) VALUES
(1,  1,  4, 'Chest X-Ray Anomaly Detection Model',          'Build a PyTorch vision model to flag pulmonary nodules with Grad-CAM visual heatmaps.',               2200.00, 3200.00, '2026-10-30', 'open'),
(2,  2,  1, 'Real-Time Credit Transaction Fraud Scorer',    'Gradient boosted fraud classifier with <40ms inference latency and SHAP explanations.',                  1800.00, 2600.00, '2026-11-10', 'open'),
(3,  3,  4, 'Drone Leaf Disease Classification System',     'Edge-ready CNN/YOLO model to detect paddy leaf blight from aerial drone imagery.',                   1500.00, 2200.00, '2026-11-18', 'open'),
(4,  4,  5, 'Academic Research Paper RAG Assistant',        'Citation-strict RAG chatbot indexing 5,000+ university PDF papers using hybrid retrieval.',            1600.00, 2400.00, '2026-11-25', 'open'),
(5,  5,  6, 'Multi-Warehouse Demand Forecasting Engine',    'Weekly SKU demand predictions across 40 retail warehouses with seasonality modeling.',                 1400.00, 2100.00, '2026-11-28', 'open'),
(6,  8,  10,'Enterprise LLM Prompt Injection Red-Team',     'Comprehensive adversarial audit and guardrail layer for internal customer support LLM.',               1500.00, 2300.00, '2026-12-01', 'open'),
(7,  6,  8, 'Warehouse AGV Path Optimization RL Policy',    'Reinforcement learning scheduler reducing autonomous guided vehicle congestion by 20%.',              2800.00, 4000.00, '2027-01-15', 'open'),
(8,  7,  5, 'Adaptive STEM Tutor Fine-Tuned LLM',           'LoRA fine-tune Llama-3 8B on Socratic STEM tutoring dialogues with rubric evaluation.',                2400.00, 3500.00, '2027-01-22', 'open'),
(9,  9,  9, 'Australian Accent Call-Center ASR Pipeline',   'Fine-tuned Whisper transcription with dual-channel speaker diarization and PII redaction.',            1900.00, 2800.00, '2027-01-30', 'open'),
(10, 10, 7, 'Solar Grid Forecasting MLOps Platform',        'Containerized MLflow + Kubernetes pipeline for hourly solar output predictions.',                     2200.00, 3100.00, '2027-02-05', 'open'),
(11, 1,  3, 'Clinical Discharge Summary NER Extractor',     'Extract medications, dosages, and follow-ups from unstructured clinical notes using spaCy/HF.',       1400.00, 2100.00, '2027-02-20', 'open'),
(12, 2,  5, 'Autonomous Financial Compliance Agent',        'LangGraph agent verifying regulatory disclosures against FCA rulebooks with audit logs.',             2000.00, 3000.00, '2027-03-01', 'open'),
(13, 5,  4, 'Automated Warehouse Barcode & Damage Scanner', 'Real-time OpenCV + YOLOv8 conveyor belt inspection service with FastAPI webhook alerts.',              1700.00, 2500.00, '2027-03-10', 'open');

-- 9. Project Required Skills (28 records)
INSERT INTO project_required_skills (project_id, skill_id, required_level) VALUES
(1,  3,  'expert'),   (1,  8,  'advanced'),
(2,  2,  'expert'),   (2,  19, 'advanced'), (2,  16, 'intermediate'),
(3,  7,  'expert'),   (3,  3,  'advanced'),
(4,  9,  'expert'),   (4,  10, 'expert'),
(5,  12, 'expert'),   (5,  13, 'advanced'), (5,  2,  'intermediate'),
(6,  20, 'expert'),   (6,  19, 'advanced'),
(7,  17, 'expert'),   (7,  3,  'expert'),
(8,  11, 'expert'),   (8,  5,  'advanced'),
(9,  18, 'expert'),   (9,  16, 'advanced'),
(10, 14, 'expert'),   (10, 15, 'expert'),   (10, 16, 'advanced'),
(11, 5,  'advanced'), (11, 6,  'expert'),
(12, 9,  'expert'),   (12, 10, 'advanced'),
(13, 7,  'expert'),   (13, 8,  'advanced');

-- 10. Project Requirements (26 records)
INSERT INTO project_requirements (requirement_id, project_id, requirement_title, requirement_detail, priority, is_met) VALUES
(1,  1,  'AUC-ROC >= 0.92 on validation split',    'Evaluate model on held-out clinical radiology test set.',               'critical', 1),
(2,  1,  'Grad-CAM overlay API',                   'Return PNG heatmap overlay alongside bounding probability.',            'high',     1),
(3,  2,  'Sub-40ms p95 scoring latency',           'FastAPI microservice benchmarked under 200 concurrent requests.',       'critical', 1),
(4,  2,  'SHAP per-transaction reason codes',      'Include top 3 risk contributors per flagged transaction.',              'high',     1),
(5,  3,  'ONNX export under 45MB',                 'Quantized model capable of running on Jetson Orin Nano.',               'critical', 1),
(6,  3,  '5-class disease confusion matrix',       'Document precision/recall across all 5 paddy leaf classes.',            'medium',   1),
(7,  4,  'Page-level PDF citations',               'Every generated answer must include clickable source document + page.', 'critical', 1),
(8,  4,  'Hybrid BM25 + dense vector search',      'Combine sparse keyword matching with dense embeddings.',                'high',     1),
(9,  5,  'MAPE below 8% on 4-week horizon',        'Validate rolling forecast accuracy across top 100 SKUs.',               'critical', 1),
(10, 5,  'CSV and JSON forecast export',           'Provide automated weekly batch export endpoint.',                      'medium',   1),
(11, 6,  'OWASP LLM Top 10 test suite',            'Automated pytest suite covering prompt injection and data leakage.',     'critical', 1),
(12, 6,  'Input/Output guardrail middleware',      'Block PII leakage and system prompt extraction attempts.',            'high',     1),
(13, 7,  'Custom Gymnasium multi-AGV grid',        'Simulate 25 autonomous robots with dynamic obstacle spawning.',         'critical', 1),
(14, 7,  '20% throughput gain vs A* baseline',     'Benchmark PPO policy against deterministic shortest-path baseline.',     'high',     0),
(15, 8,  'LoRA adapter weights + GGUF quant',      'Deliver HuggingFace adapter and 4-bit GGUF model artifact.',             'high',     1),
(16, 8,  'Socratic guidance rubric >= 85%',        'Ensure model asks guiding questions rather than giving direct answers.', 'critical', 0),
(17, 9,  'Word Error Rate <= 7.5%',                'Benchmark on 10 hours of Australian English telephony audio.',          'critical', 1),
(18, 9,  'Speaker diarization + PII masking',      'Separate Agent/Customer tracks and redact card numbers.',              'high',     1),
(19, 10, 'MLflow model registry integration',      'Automate model promotion from Staging to Production.',                  'high',     1),
(20, 10, 'Kubernetes Helm chart + HPA',            'Scale inference pods automatically based on CPU/queue depth.',          'critical', 0),
(21, 11, 'HIPAA-safe de-identification pass',      'Mask patient names and dates before entity extraction.',                'critical', 0),
(22, 11, 'JSON FHIR MedicationStatement output',   'Map extracted drug name, dosage, and frequency to FHIR schema.',        'high',     0),
(23, 12, 'Tool-augmented FCA citation lookup',     'Query indexed regulatory clauses before compliance verdict.',           'critical', 0),
(24, 12, 'Immutable decision audit trail',         'Persist every agent step and tool output for review.',                  'high',     0),
(25, 13, '30 FPS video stream processing',         'Detect damaged cartons and decode barcodes in real time.',              'critical', 0),
(26, 13, 'Webhook alert on damaged parcel',        'Emit JSON payload with snapshot URL within 500ms.',                     'medium',   0);

-- 11. Proposals (20 records across projects 1..13)
INSERT INTO proposals (proposal_id, project_id, freelancer_id, cover_letter, proposed_amount, estimated_days, proposal_status) VALUES
(1,  1,  2,  '7 years in medical imaging; I can deliver ResNet/DenseNet + Grad-CAM with full clinical metrics.', 2800.00, 21, 'pending'),
(2,  1,  7,  'Experienced in PyTorch classification and Grad-CAM heatmaps with clean FastAPI deployment.',        2950.00, 24, 'pending'),
(3,  2,  12, 'Built real-time LightGBM fraud pipelines with SHAP reason codes under 25ms latency.',               2300.00, 18, 'pending'),
(4,  2,  1,  'Can deliver XGBoost + SHAP FastAPI service with automated drift checks.',                           2450.00, 20, 'pending'),
(5,  3,  7,  'Specialist in YOLOv8 + Jetson ONNX quantization for agricultural drone vision.',                   1950.00, 16, 'pending'),
(6,  3,  2,  'Can train multi-class YOLOv8 leaf disease detector with confusion matrix evaluation.',             2100.00, 18, 'pending'),
(7,  4,  1,  'Architected multiple academic RAG systems with hybrid BM25 + Qdrant citations.',                    2150.00, 18, 'pending'),
(8,  4,  11, 'LangGraph RAG pipeline with exact page bounding-box citations and FastAPI UI.',                     2200.00, 20, 'pending'),
(9,  5,  6,  'Expert in multi-warehouse Prophet/LightGBM demand forecasting and rolling backtests.',              1850.00, 15, 'pending'),
(10, 6,  10, 'Certified AI auditor; I will execute OWASP LLM Top 10 red-teaming and guardrail filters.',          2000.00, 12, 'pending'),
(11, 7,  9,  '7 years building custom Gymnasium environments and PPO policies for robotics fleets.',             3400.00, 28, 'pending'),
(12, 8,  3,  'Fine-tuned dozens of Llama-3 educational adapters using QLoRA and DPO alignment.',                 3000.00, 21, 'pending'),
(13, 9,  8,  'Specialist in Whisper acoustic adaptation, pyannote diarization, and PII audio redaction.',         2500.00, 18, 'pending'),
(14, 10, 5,  'Production Kubernetes + MLflow + Triton deployment tailored for solar energy grids.',              2800.00, 20, 'pending'),
(15, 11, 4,  'Built clinical NER models with spaCy and BioBERT mapped to FHIR JSON.',                          1850.00, 14, 'pending'),
(16, 11, 1,  'Can integrate BioClinicalBERT NER with regex/spaCy post-processing.',                             1950.00, 16, 'pending'),
(17, 12, 11, 'Experienced in LangGraph compliance agents with deterministic audit logs.',                       2600.00, 18, 'pending'),
(18, 12, 1,  'Can architect multi-step RAG compliance verifier with structured outputs.',                       2750.00, 20, 'pending'),
(19, 13, 2,  'YOLOv8 + OpenCV barcode/damage detection pipeline at 35+ FPS.',                                   2200.00, 16, 'pending'),
(20, 13, 7,  'TensorRT accelerated conveyor scanner with FastAPI webhook integration.',                         2350.00, 15, 'pending');

-- 12. Project Assignments (10 records for projects 1..10)
--     Inserting fires trg_after_assignment_insert -> projects 1..10 become 'in_progress',
--     chosen proposals become 'accepted', competing proposals become 'rejected'.
INSERT INTO project_assignments (assignment_id, project_id, freelancer_id, proposal_id, agreed_amount, start_date, due_date, progress_percent, assignment_status) VALUES
(1,  1,  2,  1,  2800.00, '2026-09-01', '2026-09-25', 90, 'active'),
(2,  2,  12, 3,  2300.00, '2026-09-05', '2026-09-28', 95, 'active'),
(3,  3,  7,  5,  1950.00, '2026-09-10', '2026-10-02', 90, 'active'),
(4,  4,  1,  7,  2150.00, '2026-09-15', '2026-10-10', 85, 'active'),
(5,  5,  6,  9,  1850.00, '2026-09-20', '2026-10-12', 95, 'active'),
(6,  6,  10, 10, 2000.00, '2026-10-01', '2026-10-18', 90, 'active'),
(7,  7,  9,  11, 3400.00, '2026-11-01', '2026-12-20', 60, 'active'),
(8,  8,  3,  12, 3000.00, '2026-11-05', '2026-12-22', 45, 'active'),
(9,  9,  8,  13, 2500.00, '2026-11-10', '2026-12-25', 75, 'submitted'),
(10, 10, 5,  14, 2800.00, '2026-11-12', '2026-12-28', 50, 'active');

-- Mark assignments 1..6 as completed -> fires trg_before_assignment_update & trg_after_assignment_update
UPDATE project_assignments SET assignment_status = 'completed' WHERE assignment_id IN (1, 2, 3, 4, 5, 6);

-- Mark project 10 as disputed for realistic admin dispute scenario
UPDATE projects SET project_status = 'disputed' WHERE project_id = 10;

-- 13. Payments (12 records - trg_before_payment_insert auto-computes platform_fee & net_payout)
INSERT INTO payments (payment_id, assignment_id, payer_client_id, payee_freelancer_id, amount, payment_method, payment_status, transaction_ref, paid_at) VALUES
(1,  1, 1,  2,  1400.00, 'escrow',        'completed', 'TXN-2026-0001', '2026-09-10 10:15:00'),
(2,  1, 1,  2,  1400.00, 'escrow',        'completed', 'TXN-2026-0002', '2026-09-26 16:40:00'),
(3,  2, 2,  12, 2300.00, 'bank_transfer', 'completed', 'TXN-2026-0003', '2026-09-29 11:20:00'),
(4,  3, 3,  7,  1950.00, 'card',          'completed', 'TXN-2026-0004', '2026-10-03 14:05:00'),
(5,  4, 4,  1,  1075.00, 'bank_transfer', 'completed', 'TXN-2026-0005', '2026-09-22 09:30:00'),
(6,  4, 4,  1,  1075.00, 'bank_transfer', 'completed', 'TXN-2026-0006', '2026-10-11 15:10:00'),
(7,  5, 5,  6,  1850.00, 'card',          'completed', 'TXN-2026-0007', '2026-10-13 13:45:00'),
(8,  6, 8,  10, 2000.00, 'escrow',        'completed', 'TXN-2026-0008', '2026-10-19 17:00:00'),
(9,  7, 6,  9,  1700.00, 'escrow',        'completed', 'TXN-2026-0009', '2026-11-15 12:00:00'),
(10, 8, 7,  3,  1500.00, 'card',          'completed', 'TXN-2026-0010', '2026-11-20 14:30:00'),
(11, 9, 9,  8,  1250.00, 'paypal',        'completed', 'TXN-2026-0011', '2026-11-28 09:50:00'),
(12, 10,10, 5,  1400.00, 'escrow',        'pending',   'TXN-2026-0012', NULL);

-- 14. Reviews (12 records: 6 client->freelancer + 6 freelancer->client; fires trg_after_review_insert)
INSERT INTO reviews (review_id, assignment_id, reviewer_user_id, reviewee_user_id, reviewer_role, rating, comment) VALUES
(1,  1, 13, 2,  'client',     5, 'Amaya exceeded clinical AUC targets and delivered crisp Grad-CAM visualizations ahead of schedule.'),
(2,  1, 2,  13, 'freelancer', 5, 'MedVision provided well-curated DICOM samples and prompt radiologist feedback.'),
(3,  2, 14, 12, 'client',     5, 'Sub-25ms scoring latency in production with transparent SHAP codes. Outstanding work.'),
(4,  2, 12, 14, 'freelancer', 4, 'Clear requirements and smooth engineering collaboration throughout.'),
(5,  3, 15, 7,  'client',     5, 'Jetson ONNX deployment worked immediately in field drone trials.'),
(6,  3, 7,  15, 'freelancer', 5, 'AgriSense team shared labeled field datasets promptly.'),
(7,  4, 16, 1,  'client',     5, 'Academic citation accuracy is 100% grounded. Great retrieval engineering by Kavindu.'),
(8,  4, 1,  16, 'freelancer', 5, 'Wonderful research group with clear evaluation benchmarks.'),
(9,  5, 17, 6,  'client',     4, 'MAPE dropped below 7% across our primary warehouses. Minor schema tweaks handled quickly.'),
(10, 5, 6,  17, 'freelancer', 5, 'Very organized data engineering team and fast milestone sign-off.'),
(11, 6, 20, 10, 'client',     5, 'Zara uncovered critical prompt-injection vectors and shipped clean NeMo guardrails.'),
(12, 6, 10, 20, 'freelancer', 5, 'Security team was proactive and responsive during red-team exercises.');

-- 15. Disputes / Complaints (10 records for Admin handling)
INSERT INTO disputes (dispute_id, assignment_id, raised_by_user_id, handled_by_admin_id, subject, description, dispute_status, resolution_notes, resolved_at) VALUES
(1,  10, 22, 23, 'Milestone 2 Kubernetes Helm deployment delayed', 'Cluster GPU node autoscaling script failed staging verification; awaiting updated Helm chart.', 'open', NULL, NULL),
(2,  9,  21, 23, 'PII redaction regex missed synthetic ABN format', 'Some test call transcripts kept Australian Business Numbers unmasked.', 'under_review', 'Admin requested freelancer to patch regex rule and resubmit test audio.', NULL),
(3,  7,  9,  24, 'Client expanded AGV grid size mid-sprint', 'Grid grew from 25 to 60 agents without adjusting compute budget.', 'under_review', 'Mediation scheduled between LogiFlow and Marcus Weber.', NULL),
(4,  8,  19, 23, 'Clarification on Socratic evaluation rubric', 'Client requested additional 200 chemistry dialogue samples in benchmark.', 'resolved', 'Agreed on 100 bonus samples included within existing milestone.', '2026-11-22 15:30:00'),
(5,  5,  17, 24, 'Timezone column mismatch in CSV export', 'Exported timestamps used UTC instead of SGT.', 'resolved', 'Freelancer patched timezone parameter; verified by client.', '2026-10-12 18:10:00'),
(6,  4,  1,  23, 'Delayed university VPN credentials', 'Access to PDF corpus took 4 extra days due to IT onboarding.', 'closed', 'Due date extended by 4 days by mutual consent.', '2026-09-21 11:00:00'),
(7,  3,  15, 24, 'Missing lighting augmentation in edge test', 'Shadowed dusk images dropped recall slightly.', 'resolved', 'Added synthetic low-light augmentation; re-verified at 91% mAP.', '2026-10-01 14:20:00'),
(8,  2,  14, 23, 'SHAP JSON payload nesting change', 'Requested flat key-value format for legacy gateway compatibility.', 'closed', 'Adapter updated and accepted.', '2026-09-27 16:00:00'),
(9,  6,  20, 24, 'Request for executive PDF summary format', 'Needed board-ready PDF alongside pytest JSON output.', 'resolved', 'Executive summary delivered and signed off.', '2026-10-18 12:45:00'),
(10, 1,  13, 23, 'DICOM metadata anonymization check', 'Double-check patient tags stripped prior to model input.', 'closed', 'Confirmed full DICOM tag scrubbing in preprocessing script.', '2026-09-24 10:05:00');
