🏙️ Sahaay – Crowdsourced Civic Issue Reporting Platform

Sahaay is a web-based platform that enables citizens to easily report everyday civic issues — potholes, broken streetlights, overflowing garbage bins, etc. — and helps municipal authorities track, prioritize, and resolve them through a centralized dashboard.

✨ Features

📍 Geo-tagged reports with location data

📸 Photo uploads for context

📝 Short descriptions or notes for clarity

📊 Interactive admin dashboard to view, categorize, and manage issues

🔔 Real-time updates to track issue resolution progress

🗂️ Automated routing to departments (roads, sanitation, electricity, etc.)

🛠️ Tech Stack

Backend: PHP

Database: Amazon RDS (MySQL/PostgreSQL)

Hosting: AWS EC2 (Linux server)

Storage: Amazon S3 (planned for images/media)

Monitoring & Logs: Amazon CloudWatch

Frontend: Basic web interface (HTML/CSS/JS)

🚀 Getting Started
Prerequisites

AWS account

Linux CLI knowledge

PHP 7.4+

MySQL/PostgreSQL

Installation
# Clone the repository
git clone https://github.com/your-username/sahaay.git

# Go into the project directory
cd sahaay

# Configure your environment (RDS connection, env variables)
cp .env.example .env

# Start PHP server (example)
php -S 0.0.0.0:8000

Deployment on AWS

Launch an EC2 instance (Linux).

Install PHP, Apache/Nginx, and required extensions.

Connect your instance to Amazon RDS.

Upload the project files to EC2.

Configure CloudWatch for monitoring.

(Optional) Set up S3 for storing images.

📌 Roadmap

Mobile app (React Native / Flutter)

AI/ML classification of issue types

Reputation & trust scoring for reporters

Multi-city scaling & load balancing (AWS ALB, Auto Scaling)

🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you’d like to change.

📜 License

MIT License – feel free to use, modify, and distribute.

⚡ Built on AWS with the mission to make cities more accountable, transparent, and citizen-friendly.
