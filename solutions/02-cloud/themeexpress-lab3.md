# Week 3 Lab Report: EC2 Web Server with nginx and Security Groups

**Course:** DevOps Bootcamp, Week 3

**Name:** Md Kamrul Islam

**Date:** 14 December 2026

**Region used:** Asia Pacific (Tokyo), ap-northeast-1

---

## What I set out to do

The lab asked me to launch a small Linux instance on EC2, connect to it, look around, and then clean everything up. I added one more goal: install nginx on the instance and open the page from my own browser, so I could see the security group rules working for real instead of just reading about them.

## Getting the account ready first

Before I touched EC2, I spent some time getting the AWS account into a safe state:

- I set up a **budget alert** in AWS Budgets so I'd get an email if anything started costing money. I learned that a budget only sends alerts. It doesn't stop anything, so cleanup is still my job.
- I created an **IAM user (mislam1)** with admin access through a group, gave it a console password, and turned on **MFA**. I'm not using the root user for daily work.
- I checked which **billing plan** the account is on, because I wanted this lab to stay inside the Free Tier.

This took longer than the lab itself, mostly because I have two AWS accounts with the same IAM user name and kept mixing them up (more on that below).

## How I configured the instance

| Setting | What I chose |
|---|---|
| Name | week3-linux-lab |
| AMI | Amazon Linux 2023 (kernel 6.18), 64-bit x86, Free tier eligible |
| Instance type | t3.micro (Free tier eligible) |
| Key pair | New RSA key pair, `week3-lab-key.pem` |
| Network | Default VPC, no subnet preference |
| Public IP | Enabled (needed to reach nginx from my laptop) |
| Storage | Default 8 GiB gp3 root volume |
| File systems | None |
| Security group | New group `week3-nginx-sg` |

**Security group inbound rules:**

| Type | Port | Source |
|---|---|---|
| SSH | 22 | my home IPv4 address /32 |
| HTTP | 80 | my home IPv4 address /32 |

Nothing was opened to `0.0.0.0/0`.

This is the final security group I launched with (I hid my home IP):

![Security group rules](./themeexpress-lab3-evidence/02-security-group-rules.png)

## Connecting and installing nginx

Once the instance was running and the status checks had passed, I connected from the Terminal on my Mac:

```bash
chmod 400 week3-lab-key.pem
ssh -i week3-lab-key.pem ec2-user@<public-ip>
```

Then I installed nginx and started it:

```bash
sudo dnf install -y nginx
sudo systemctl enable --now nginx
systemctl status nginx
```

When I opened `http://<public-ip>` in my browser, I got the **"Welcome to nginx!"** page. To be sure the page was really coming from my own instance and not somewhere else, I replaced it with my own text:

```bash
echo "<h1>Hello from mislam1's EC2 server</h1>" | sudo tee /usr/share/nginx/html/index.html
```

After a refresh, my message showed up, so that settled it.

Here's the default nginx page, the first time it loaded in my browser:

![nginx welcome page](./themeexpress-lab3-evidence/04-nginx-welcome.png)

<!-- Add your Part D output here (whoami, hostname, uname -a, cat /etc/os-release, free -h, df -h, ip addr) and answer the six questions from the lab sheet. -->

## Problems I ran into and how I fixed them

**1. I forgot the key pair.**
The key pair field on the launch page was empty, and it's required. I clicked "Create new key pair", made an RSA `.pem` key and saved it on my Mac.

**2. SSH was open to the whole internet by default.**
The launch wizard set SSH to "Anywhere (0.0.0.0/0)" and showed a yellow warning. The lab sheet says never to do that, so I changed it to my own IP only.

This is my first attempt at the launch page, before I fixed problems 1 and 2. You can see the empty key pair, SSH from Anywhere and the yellow warning:

![First try at the launch settings](./themeexpress-lab3-evidence/01-launch-first-try.png)

**3. "My IP" picked my IPv6 address, not IPv4.**
This one confused me. The console filled in an address starting with `240f:...`, which is IPv6. My instance only had a public IPv4 address, and my Mac connects to it over IPv4, so that rule would never have matched and SSH would have timed out. I looked up my IPv4 address at `checkip.amazonaws.com` and entered it by hand as a Custom source with `/32` on the end.

**4. The second rule was HTTPS instead of HTTP.**
When I switched to the advanced network settings, the second rule was HTTPS (port 443) open to everyone. nginx was going to serve plain HTTP on port 80, so I changed the type to HTTP, removed the `0.0.0.0/0` source and put my own IP in.

**5. The browser "Connect" button wasn't going to work.**
I wanted to use the EC2 Instance Connect button in the console. It turns out that connection comes from AWS's own servers, not from my laptop, so my security group (which only allows my IP) would block it. I used SSH from my own Terminal instead, which is Option 2 on the lab sheet anyway. In a way this showed the firewall was doing its job.

**6. The SSH "authenticity of host can't be established" message.**
The first time I connected, SSH showed a fingerprint and asked whether to continue. I wasn't sure if something was wrong. It's normal for any new server: my Mac had never seen this host before. I typed `yes`, and it saved the fingerprint for next time.

![SSH asking about the host fingerprint](./themeexpress-lab3-evidence/03-ssh-first-connect.png)

**7. I wasn't sure which IP address was which.**
There were two addresses and I kept mixing them up:
- the instance's **public IP**, which is what I type into the browser and the `ssh` command
- my **home IP**, which goes into the security group rules

Once I thought of it as "where I'm going" vs. "where I'm coming from", it made sense. I found the instance's public IP in **EC2 → Instances → Details → Public IPv4 address**.

**8. Two AWS accounts with the same user name.**
I have two AWS accounts, and both have an IAM user called mislam1. At one point the CLI said I wasn't allowed to list users, even though I could see AdministratorAccess on the user in the console. The console and the terminal were simply signed in to different accounts. I now check the **account ID** at the top right before doing anything, and I can confirm what the CLI is using with `aws sts get-caller-identity`.

## Cleanup

Everything was removed in the Tokyo region after I finished:

- [x] Instance terminated (state shows **Terminated**, public IP released)
- [x] EBS volumes checked, nothing left behind
- [x] Elastic IPs checked, none allocated
- [x] Security group `week3-nginx-sg` deleted
- [x] Key pair `week3-lab-key` deleted in the console, and the `.pem` file deleted from my Mac
- [ ] Billing to be checked again in a day or two

![Terminated instance](./themeexpress-lab3-evidence/05-terminated.png)

nginx didn't need any separate cleanup. It lived on the instance's disk, so it went away when the instance was terminated.

## What I took away from this

- Most of the work in this lab wasn't launching the VM. It was getting the **network rules right**. Being strict with the security group (only my IP, only the ports I need) was easy once I understood what each field meant.
- The console's default choices aren't always safe. It suggested SSH from anywhere, and "My IP" picked the wrong IP version for my setup. I need to read what it fills in rather than click through.
- **Terminate is not the same as Stop.** A stopped instance still keeps its disk, which can be billed. For a throwaway lab, terminating is the right move.
- Keeping track of **which account and region** I'm in matters a lot more than I expected.

## Success criteria

| Criterion | Status |
|---|---|
| Instance launched in the intended region | Done (Tokyo) |
| SSH restricted to my IP | Done |
| Connected and checked the Linux system | Done |
| Instance details identified in the console | Done |
| Instance terminated | Done |
| Leftover billable resources checked | Done |
| Evidence saved without secrets | Done (IPs and IDs hidden in screenshots) |
