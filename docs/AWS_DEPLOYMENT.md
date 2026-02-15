# AWS EC2 Free Tier Deployment Guide

This guide explains how to deploy the Online Attendance Management System on AWS EC2 Free Tier (completely free for 12 months).

## Prerequisites

1. AWS Account (Free tier eligible)
2. GitHub repository with your code
3. SSH client (Terminal on Mac/Linux, PuTTY on Windows)

## Step 1: Launch EC2 Instance

1. **Login to AWS Console** → Go to EC2 → Click "Launch Instance"

2. **Configure Instance:**
   - **Name:** attendance-management-server
   - **AMI:** Amazon Linux 2023 (Free tier eligible)
   - **Instance Type:** t2.micro (Free tier - 750 hours/month)
   - **Key Pair:** Create new → Download .pem file (KEEP THIS SAFE!)
   - **Network Settings:**
     - Allow SSH (port 22)
     - Allow HTTP (port 80)
     - Allow HTTPS (port 443)
     - Add Custom TCP Rule: Port 5000

3. **Storage:** 8 GB gp3 (Free tier eligible)

4. **Launch Instance**

## Step 2: Connect to EC2

```bash
# Make key file secure (Mac/Linux)
chmod 400 your-key.pem

# Connect via SSH
ssh -i "your-key.pem" ec2-user@your-instance-public-ip
```

## Step 3: Install Docker & Docker Compose

```bash
# Update system
sudo yum update -y

# Install Docker
sudo yum install docker -y
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installation
docker --version
docker-compose --version

# Logout and login again to apply group changes
exit
# SSH back in
```

## Step 4: Clone & Deploy Application

```bash
# Clone your repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO

# Create environment file
cat > .env << EOF
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://mongodb:27017/college
JWT_SECRET=$(openssl rand -base64 32)
CLIENT_URL=http://YOUR_EC2_PUBLIC_IP:3000
EOF

# Build and start containers
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

## Step 5: Configure Domain (Optional - Free)

### Using AWS Route 53 (if you have a domain):
1. Go to Route 53 → Create Hosted Zone
2. Add A Record pointing to your EC2 public IP

### Using Free Subdomain (Freenom or similar):
1. Get a free domain from freenom.com
2. Point DNS to your EC2 public IP

## Step 6: Enable HTTPS (Free with Let's Encrypt)

```bash
# Install Certbot
sudo yum install certbot -y

# Get SSL certificate (replace with your domain)
sudo certbot certonly --standalone -d yourdomain.com

# Set up auto-renewal
sudo crontab -e
# Add: 0 0 * * * /usr/bin/certbot renew --quiet
```

## Step 7: Set Up Continuous Deployment

The GitHub Actions workflow in `.github/workflows/ci-cd.yml` is already configured. Add these secrets to your GitHub repository:

**Settings → Secrets and variables → Actions → New repository secret:**

| Secret Name | Value |
|------------|-------|
| `EC2_HOST` | Your EC2 public IP |
| `EC2_USER` | ec2-user |
| `EC2_SSH_KEY` | Contents of your .pem file |
| `DOCKER_USERNAME` | Your Docker Hub username |
| `DOCKER_PASSWORD` | Your Docker Hub password/token |

## Cost Summary (Free Tier)

| Service | Free Tier | Cost After Free Tier |
|---------|-----------|---------------------|
| EC2 t2.micro | 750 hours/month for 12 months | ~$8.50/month |
| EBS 8GB | 30GB for 12 months | ~$0.80/month |
| Data Transfer | 100GB/month outbound | $0.09/GB |

**Total: $0/month for first 12 months** (within free tier limits)

## Monitoring

```bash
# Check container status
docker-compose ps

# View real-time logs
docker-compose logs -f server

# Check resource usage
docker stats

# Restart services
docker-compose restart
```

## Troubleshooting

### Application not accessible:
1. Check Security Group allows port 5000
2. Verify containers are running: `docker-compose ps`
3. Check logs: `docker-compose logs server`

### Database connection issues:
1. Wait for MongoDB to start (30 seconds)
2. Check MongoDB logs: `docker-compose logs mongodb`

### Out of memory:
1. Create swap space:
```bash
sudo dd if=/dev/zero of=/swapfile bs=128M count=16
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
```

## API Endpoints Reference

After deployment, your API will be available at:
`http://YOUR_EC2_PUBLIC_IP:5000`

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check |
| `/auth/register` | POST | Register user |
| `/auth/login` | POST | Login |
| `/auth/profile` | GET | Get profile |
| `/admin/dashboard` | GET | Admin stats |
| `/admin/students` | GET | List students |
| `/student/:roll` | GET | Student attendance |
| `/faculty/login-upload` | POST | Upload attendance |

## Support

For issues, check:
1. Docker logs: `docker-compose logs`
2. AWS EC2 Console → Instance → Monitoring
3. Open an issue on GitHub
