# Week 3: Cloud Foundations and EC2 — Shahed Alam

**GitHub:** shahedtamal  
**Date completed:** 2026-12-02  
**Environment:** AWS account (free plan, root user with MFA), Tokyo Region, MacBook Air (Apple Silicon) with Terminal

## How to review this submission

| What | Where |
| --- | --- |
| Task 1: Cloud concepts (7 answers) | [Task 1](#task-1-cloud-concepts) below |
| Task 2: Architecture diagram | [Task 2](#task-2-architecture-diagram) below and `architecture/week3-cloud-architecture.png` |
| Task 3: EC2 lab record and evidence | [Task 3](#task-3-ec2-lab) below and the `evidence/` folder |
| Task 4: AWS vs Azure vs Google Cloud | [Task 4](#task-4-compare-cloud-providers) below |
| Task 5: Reflection | [Task 5](#task-5-reflection) below |

The screenshots hide my AWS account ID, my home IP address and the instance's public IP. No private keys, passwords or access keys are included.

---

# Task 1: Cloud Concepts

## 1. What is cloud computing, and what problem does it solve?

Cloud computing means renting computing resources (servers, storage, databases and networking) over the internet from a provider like AWS, and paying only for what I use. It solves several problems: I don't have to buy servers upfront, I don't have to maintain the hardware myself, and I can get a server in minutes instead of weeks. I can also increase or decrease the size when I need to. However, cloud is not automatically cheaper or more secure. It depends on how we design and manage it.

## 2. Explain IaaS, PaaS and SaaS with one example each.

- **IaaS:** The provider gives the infrastructure (servers, storage and network). I manage the operating system, software, application and data. Example: Amazon EC2.
- **PaaS:** The provider gives the platform (servers, operating system and runtime) and manages it. I only give the application code and data. Example: AWS Elastic Beanstalk.
- **SaaS:** The provider gives a ready-to-use application. I only use it and manage my own data and settings. Example: Gmail, GitHub.

## 3. Compare public, private and hybrid cloud.

- **Public cloud:** Anyone can rent resources from a provider's infrastructure. Many customers share the same hardware, but each customer is isolated from the others. Example: AWS, Azure, Google Cloud.
- **Private cloud:** Cloud infrastructure dedicated to one organization only. The organization can run it itself or a third party can run it for them. It is often used for sensitive data. Used by: banks, hospitals, government.
- **Hybrid cloud:** A mix of private (or on-premises) and public cloud that work together. Example: I keep my files on my own home server and keep a backup copy in AWS S3.

## 4. Explain Region and Availability Zone.

- **Region:** A geographic area where a cloud provider has data centers, like a city or part of a country. AWS has many Regions around the world. For example, Tokyo (ap-northeast-1) is an AWS Region. We choose a Region based on distance to users, available services, data rules and cost.
- **Availability Zone (AZ):** Inside each Region, AWS has several separate data centers called Availability Zones, like different branches in the same city. Each AZ has its own power and network, so a problem in one AZ does not affect the others.
- **Why use multiple AZs:** If I run my servers in more than one AZ and one AZ goes down, my website or app can keep running because I still have servers in another AZ. This is called high availability. I still need backups, because a mistake like deleting data would affect every AZ.

## 5. What is the shared responsibility model?

Security in the cloud is shared between the cloud provider and the customer.

- **AWS** is responsible for the security **of** the cloud: the data centers, the physical hardware, the network and the virtualization layer.
- **I** am responsible for the security **in** the cloud: my own data, passwords and SSH keys, who can access my resources, operating system updates, and network rules such as security groups.
- **Example (EC2):** On EC2, AWS manages the physical servers and the virtualization that provides resizable virtual servers, and I manage the operating system, its security updates and access control (SSH keys and the security group).

The split changes with the service type: with IaaS I manage more, and with SaaS the provider manages more. My data and access are always my responsibility.

## 6. Explain vertical scaling, horizontal scaling and elasticity.

- **Vertical scaling (scale up/down):** When many users visit my site, I make the same server bigger by adding more CPU or memory. When traffic drops, I can make it smaller again.
- **Horizontal scaling (scale out/in):** When many users visit my site, I add more separate servers to share the load. When traffic drops, I remove the extra servers.
- **Elasticity:** The system's capacity follows the demand. When the website gets a lot of traffic, capacity increases, and when traffic is back to normal, it goes back down. This can happen automatically or manually, so I only pay for what I need. Example: an online shop adds servers during a sale and removes them after.

## 7. Give two reasons why cloud resources can create unexpected costs.

1. **Forgetting to turn off resources:** A server is billed for as long as it runs. If I forget to terminate it after a lab, it keeps running and I get an extra bill. Also, stopping a server is not the same as terminating it: a stopped server's disk (EBS) and public IP can still be charged.
2. **Data transfer:** Sending data out to the internet can cost money. If my website suddenly gets a lot of traffic, or I transfer a lot of data without checking the price first, the bill can be much higher than I expected.

---

# Task 2: Architecture Diagram

![Week 3 cloud architecture](architecture/week3-cloud-architecture.png)

```mermaid
flowchart LR
    admin["👤 Admin laptop (Mac)<br/>my public IP"]
    internet(("🌐 Internet"))

    subgraph region["AWS Region: Asia Pacific (Tokyo) ap-northeast-1"]
        subgraph vpc["Default VPC 172.31.0.0/16"]
            igw["Internet Gateway"]
            subgraph az["Availability Zone: ap-northeast-1a"]
                subgraph subnet["Public subnet 172.31.32.0/20"]
                    subgraph sg["🔐 Security group: launch-wizard-1<br/>NETWORK ACCESS CONTROL<br/>Inbound: SSH TCP 22 from admin IP /32 only"]
                        ec2["🖥️ EC2 instance: week3-linux-lab<br/>t3.micro, Amazon Linux 2023<br/>COMPUTE"]
                    end
                end
            end
        end
    end

    admin -- "1. SSH TCP 22 with key pair" --> internet
    internet -- "2." --> igw
    igw -- "3. allowed only from admin IP" --> ec2
```

- **Traffic direction:** I connect from my laptop over SSH (TCP port 22). The traffic goes through the internet and the VPC's Internet Gateway to the EC2 instance. Responses come back the same way.
- **Compute:** the **EC2 instance** provides the compute (CPU, memory and the Linux operating system).
- **Network access control:** the **security group** decides which traffic can reach the instance. It allows only SSH on port 22, and only from my own IP address (/32). All other inbound traffic is blocked.
- **Region and AZ:** the instance runs in one Availability Zone (ap-northeast-1a) inside the Tokyo Region.

---

# Task 3: EC2 Lab

## Configuration

| Setting | Value |
| --- | --- |
| Name | week3-linux-lab |
| AMI | Amazon Linux 2023 AMI 2023.12.20261127.0 x86_64 HVM kernel-6.18 (Free tier eligible) |
| Instance type | t3.micro (2 vCPU, 1 GiB memory) |
| Region | Asia Pacific (Tokyo) ap-northeast-1 |
| Availability Zone | ap-northeast-1a |
| Network | Default VPC, auto-assigned public IPv4, no Elastic IP |
| Storage | 8 GiB gp3 root volume |
| Key pair | New RSA key pair (.pem), kept only on my laptop with `chmod 400` |
| Private IP | 172.31.46.36 |
| SSH restriction | Security group `launch-wizard-1`: inbound SSH, TCP port 22, source = my own IPv4 address /32 only. No HTTP or HTTPS rule. |

![Security group inbound rule](evidence/security-group.png)

![EC2 instance running](evidence/ec2-instance.png)

## How I connected

From the Terminal on my Mac, with SSH and the key pair:

```bash
chmod 400 ~/.ssh/week3-lab-key.pem
ssh -i ~/.ssh/week3-lab-key.pem ec2-user@<public-ip>
```

## Linux inspection output

```
[ec2-user@ip-172-31-46-36 ~]$ whoami
ec2-user
[ec2-user@ip-172-31-46-36 ~]$ hostname
ip-172-31-46-36.ap-northeast-1.compute.internal
[ec2-user@ip-172-31-46-36 ~]$ uname -a
Linux ip-172-31-46-36.ap-northeast-1.compute.internal 6.18.62-127.181.amzn2023.x86_64 #2 SMP PREEMPT_DYNAMIC Fri Nov 27 01:40:00 UTC 2026 x86_64 x86_64 x86_64 GNU/Linux
[ec2-user@ip-172-31-46-36 ~]$ cat /etc/os-release
NAME="Amazon Linux"
VERSION="2023"
ID="amzn"
ID_LIKE="fedora"
PRETTY_NAME="Amazon Linux 2023.12.20261127"
SUPPORT_END="2029-06-30"
[ec2-user@ip-172-31-46-36 ~]$ uptime
 11:14:45 up  1:39,  2 users,  load average: 0.00, 0.00, 0.00
[ec2-user@ip-172-31-46-36 ~]$ nproc
2
[ec2-user@ip-172-31-46-36 ~]$ free -h
               total        used        free      shared  buff/cache   available
Mem:           913Mi       146Mi       484Mi       0.0Ki       282Mi       636Mi
Swap:             0B          0B          0B
[ec2-user@ip-172-31-46-36 ~]$ df -h
Filesystem        Size  Used Avail Use% Mounted on
devtmpfs          4.0M     0  4.0M   0% /dev
tmpfs             457M     0  457M   0% /dev/shm
tmpfs             183M  464K  183M   1% /run
/dev/nvme0n1p1    8.0G  1.7G  6.3G  21% /
tmpfs             457M     0  457M   0% /tmp
/dev/nvme0n1p128   10M  1.3M  8.7M  13% /boot/efi
[ec2-user@ip-172-31-46-36 ~]$ df -hT /
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/nvme0n1p1 xfs   8.0G  1.7G  6.3G  21% /
[ec2-user@ip-172-31-46-36 ~]$ ip addr
1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    inet 127.0.0.1/8 scope host lo
2: ens5: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 9001 qdisc mq state UP group default qlen 1000
    inet 172.31.46.36/20 metric 512 brd 172.31.47.255 scope global dynamic ens5
```

![SSH terminal](evidence/ssh-terminal.png)

The screenshot shows the login and the output down to `df -h`. The `ip addr` output is included as text above.

## Lab questions

1. **Which user are you connected as?** `ec2-user`
2. **Which Linux distribution and version is running?** Amazon Linux 2023 (2023.12.20261127), kernel 6.18.62
3. **How many CPUs are visible?** 2
4. **How much memory is available?** 913 MiB total, 636 MiB available
5. **What filesystem is mounted as the root filesystem?** `/dev/nvme0n1p1`, type `xfs`, 8 GB, mounted on `/`
6. **What private IP address does the instance have?** 172.31.46.36 (interface `ens5`, /20 subnet)

## Problems and fixes

1. **SSH timed out.** When I chose "My IP" in the launch form, AWS saved an IPv6 range (because my browser was using IPv6), but I connected to the instance's IPv4 address. The security group did not allow my IPv4 address, so I got `Operation timed out`. I found my IPv4 address with `curl -4 https://checkip.amazonaws.com`, deleted the IPv6 rule and added an SSH rule for my IPv4 address with /32. After that, SSH worked. I also learned that /32 means one single address in IPv4, but a very large range in IPv6.
2. **The default SSH rule was "Anywhere 0.0.0.0/0".** I changed it to my IP only before launching.
3. **The SSH session froze** while I was taking screenshots and the connection was idle. I closed it with `Enter ~ .` and connected again.
4. **macOS did not let Terminal read my Downloads folder,** so I moved the downloaded `.pem` file to `~/.ssh` with Finder before running `chmod 400`.

## Cleanup

| Step | Result |
| --- | --- |
| Instance | Terminated (normal OS shutdown) |
| EBS volumes in Tokyo | "You currently have no volumes in this region" |
| Public IPv4 | Released automatically with the instance |
| Elastic IPs | "No Elastic IP addresses found in this Region" |
| Security group `launch-wizard-1` | Deleted (kept the `default` group) |
| Key pair | Deleted the `.pem` file from my laptop and the key pair from AWS |

![Instance terminated](evidence/cleanup.png)

The instance ran for about 1 hour 50 minutes on t3.micro, covered by my free plan credits.

---

# Task 4: Compare Cloud Providers

| Capability | AWS | Azure | Google Cloud |
| --- | --- | --- | --- |
| Virtual machine service | EC2 | Virtual Machines | Compute Engine |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Virtual network | VPC | Virtual Network (VNet) | VPC network |
| Identity and access service | IAM | Microsoft Entra ID and Azure RBAC | Cloud IAM |

These services do the same job, but they are not identical. They are different in price, features and interface. For example, if I know EC2 well, I still need to learn how Azure Virtual Machines work, because the settings and prices are not the same.

---

# Task 5: Reflection

## 1. What was the most confusing part of the lab?

Everything was confusing for me because I am completely new to cloud. Every step was new, so I asked an AI assistant to explain each step before I did it. The most confusing moment was when SSH timed out. AWS had saved my IPv6 range as "My IP", but I was connecting over IPv4. I found my IPv4 address with `curl -4 https://checkip.amazonaws.com` and changed the security group rule to that address with /32. After that, SSH worked.

## 2. What security decision did you make?

I made two security decisions:

1. **SSH only from my IP:** I allowed SSH (port 22) only from my own IPv4 address with /32, not from Anywhere (0.0.0.0/0). If SSH is open to everyone, attackers on the internet can try to log in. With /32, only my one address can connect.
2. **Hiding sensitive information:** In my screenshots, I hid my IP addresses and my AWS account ID, because this repository is public and anyone could see them.

## 3. What could still generate a cost after an instance is terminated?

- **EBS volumes:** a disk that was not set to delete on termination, or an extra disk, stays and is billed. After my lab, I checked Volumes and it showed "no volumes".
- **Elastic IP addresses:** an Elastic IP that is still allocated is billed even without a server. I checked and had none.
- **Snapshots:** backup copies of a disk are billed for their storage.
- **S3 buckets:** files in S3 are billed for storage. I still have one small bucket from an earlier practice.

Security groups and key pairs do not cost money, but I deleted the ones from this lab to keep the account clean.

## 4. What would you improve before using this design for a real business application?

1. **Use my own VPC with public and private subnets:** in this lab I used the default VPC, where all subnets are public. For a real application, I would put the web part in a public subnet and keep databases and other private servers in a private subnet, so they cannot be reached from the internet.
2. **Run servers in multiple Availability Zones:** in this lab I had one server in one AZ (ap-northeast-1a). If that AZ or server goes down, the application stops. With servers in two or more AZs, the application can keep running.
