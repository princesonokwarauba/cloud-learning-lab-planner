// Cloud Learning Lab Planner — Exercise definitions
// All cost figures are illustrative only. Actual AWS charges depend on your
// account type, region, usage, and current AWS pricing. Always verify costs
// at https://aws.amazon.com/pricing/ before starting an exercise.
// Free Tier eligibility varies by account type — check
// https://aws.amazon.com/free/ for current terms.

export const EXERCISES = [

  // ── EC2 ──────────────────────────────────────────────────────────────────
  {
    id: "ec2-01",
    service: "EC2",
    serviceColor: "#FF9900",
    title: "Launch Your First EC2 Instance",
    difficulty: "Beginner",
    estimatedMinutes: 30,
    objectives: [
      "Understand the core EC2 launch workflow: selecting an AMI, instance type, key pair, and security group.",
      "Explain what IMDSv2 is and why its session-oriented authentication reduces the risk of unauthorised metadata access.",
      "Retrieve live instance metadata from inside a running instance using the two-step IMDSv2 token approach.",
    ],
    prerequisites: {
      knowledge: [
        "Basic familiarity with the AWS Management Console.",
        "Understanding of what a virtual machine is.",
        "Awareness that SSH is used to connect to Linux servers remotely.",
      ],
      tools: [
        "A modern web browser with access to the AWS Console.",
        "No local SSH client required — this exercise uses EC2 Instance Connect in the browser.",
      ],
      permissions: [
        "IAM permission to call ec2:RunInstances, ec2:CreateSecurityGroup, ec2:CreateKeyPair, and ec2:TerminateInstances.",
        "Permission to use EC2 Instance Connect (ec2-instance-connect:SendSSHPublicKey).",
      ],
      billingWarning: "⚠️ BILLABLE: This exercise launches an EC2 instance and assigns a public IPv4 address. AWS charges for running EC2 instances and for all in-use public IPv4 addresses (since February 2024). Terminate the instance and release any Elastic IP immediately after the exercise to minimise cost.",
    },
    quiz: [
      {
        question: "What is the primary security benefit of enforcing IMDSv2 (instead of allowing IMDSv1) on an EC2 instance?",
        options: [
          "It encrypts the EBS volume automatically.",
          "It uses session-oriented authentication tokens and additional HTTP controls to reduce the risk of unauthorised access to instance metadata and credentials.",
          "It disables the instance metadata endpoint entirely so no credentials are exposed.",
          "It requires multi-factor authentication to SSH into the instance.",
        ],
        correctIndex: 1,
        explanation: "IMDSv2 requires a session token obtained via a PUT request with a TTL header before any metadata can be read. This session-oriented approach, combined with protections such as the hop-limit on the TTL, significantly reduces the risk that misconfigured applications or vulnerabilities can read instance metadata without authorisation. IMDSv1 had no such requirement.",
      },
      {
        question: "When creating a security group for SSH access, which source CIDR is the most secure choice for the inbound rule on port 22?",
        options: [
          "0.0.0.0/0 — allows SSH from anywhere on the internet.",
          "::/0 — allows SSH from any IPv6 address.",
          "Your own public IP address /32 — restricts SSH to one public IP, which may represent multiple devices behind a NAT gateway.",
          "10.0.0.0/8 — allows SSH from the entire private RFC-1918 range.",
        ],
        correctIndex: 2,
        explanation: "A /32 CIDR restricts the rule to a single public IPv4 address. If your network uses NAT, multiple devices behind that NAT will share the same public IP, so this is not equivalent to allowing only one device — but it still limits exposure far more than opening port 22 to 0.0.0.0/0, which allows brute-force and exploit attempts from the entire internet.",
      },
      {
        question: "After launching a t2.micro instance, you notice Status Checks shows '1/2 checks passed'. What should you do?",
        options: [
          "Immediately terminate and re-launch the instance.",
          "Wait — AWS runs both a system status check and an instance status check, and they can take a few minutes to complete.",
          "Reboot the instance using the CLI right away.",
          "Contact AWS Support because a failed status check always indicates hardware failure.",
        ],
        correctIndex: 1,
        explanation: "Status checks run automatically after launch and typically complete within 2–5 minutes. Seeing 1/2 is normal during the initialisation phase. Only if checks remain failed for an extended time should you investigate further.",
      },
    ],
    description:
      "Provision a t2.micro Linux instance in the AWS Console, connect via EC2 Instance Connect, and query instance metadata using the secure IMDSv2 protocol.",
    steps: [
      "Open the EC2 Console and choose Launch Instance.",
      "Select Amazon Linux 2023 AMI.",
      "Choose t2.micro instance type.",
      "Under Advanced Details, set Metadata version to V2 only (IMDSv2). This prevents SSRF-based credential theft via the metadata endpoint.",
      "Create a new key pair (RSA / .pem) and download it to a secure location.",
      "In Network Settings, create a security group allowing SSH (port 22) from your IP address only — not 0.0.0.0/0.",
      "WARNING: AWS charges for all in-use public IPv4 addresses (since February 2024). A public IP is needed for EC2 Instance Connect in this exercise. Check https://aws.amazon.com/vpc/pricing/ for current rates.",
      "Launch the instance and wait for Status Checks to show 2/2 checks passed.",
      "Connect using EC2 Instance Connect in the browser.",
      "Query instance metadata using IMDSv2 — two steps are required:",
      "Step 1: get a session token: TOKEN=$(curl -sX PUT http://169.254.169.254/latest/api/token -H X-aws-ec2-metadata-token-ttl-seconds:21600)",
      "Step 2: use the token: curl -sH \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/instance-id"
    ],
    costInfo: {
      estimate: "Illustrative: a t2.micro running for under an hour plus one public IPv4 address.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/ec2/pricing/ and https://aws.amazon.com/vpc/pricing/."
    },
    cleanup: [
      "In the EC2 Console, select only the instance you launched for this exercise.",
      "Choose Instance State > Terminate Instance and confirm. Termination is permanent.",
      "If you created a new key pair for this exercise and no longer need it: go to EC2 > Key Pairs, select it, and delete it. Do not delete key pairs shared with other instances.",
      "If you created a new security group for this exercise: go to EC2 > Security Groups, verify no other instances reference it, then delete it.",
      "If an Elastic IP was allocated during this exercise: go to EC2 > Elastic IPs, select only the one you allocated, and choose Release. Unattached and in-use public IPv4 addresses both incur charges.",
      "Verify the instance shows terminated before closing the console."
    ]
  },

  {
    id: "ec2-02",
    service: "EC2",
    serviceColor: "#FF9900",
    title: "Attach and Use an EBS Volume",
    difficulty: "Intermediate",
    estimatedMinutes: 45,
    objectives: [
      "Describe the relationship between EC2 instances and EBS volumes, including availability zone constraints.",
      "Identify the correct block device name for a newly attached EBS volume on both Xen and Nitro instance types using lsblk.",
      "Format, mount, write to, and cleanly unmount an EBS volume before detaching it.",
    ],
    prerequisites: {
      knowledge: [
        "Completion of ec2-01 or equivalent: you need a running EC2 instance to attach the volume to.",
        "Basic Linux command-line familiarity (ls, sudo, mkdir).",
        "Understanding that block devices must be formatted before use.",
      ],
      tools: [
        "A running EC2 instance accessible via SSH or EC2 Instance Connect.",
        "AWS Console access to EC2 > Volumes.",
      ],
      permissions: [
        "IAM permissions: ec2:CreateVolume, ec2:AttachVolume, ec2:DetachVolume, ec2:DeleteVolume.",
      ],
      billingWarning: "⚠️ BILLABLE: EBS gp3 volumes incur storage charges per GB-month from the moment they are created, even when not attached to an instance. Delete the volume immediately after the exercise.",
    },
    quiz: [
      {
        question: "You attach a 1 GiB EBS volume to a Nitro-based EC2 instance (e.g. t3.micro). Which command shows you the correct device name to use?",
        options: [
          "df -h — shows disk space usage for mounted filesystems.",
          "lsblk — lists all block devices and their sizes, letting you identify the new 1 GiB device.",
          "fdisk -l /dev/xvdf — always correct on Nitro instances.",
          "mount | grep ebs — shows currently mounted EBS volumes.",
        ],
        correctIndex: 1,
        explanation: "lsblk lists every block device attached to the instance with its size. On Nitro instances, EBS volumes appear as NVMe devices (e.g. nvme1n1) regardless of the device name shown in the console. Checking lsblk and confirming the 1 GiB size is the safest way to identify the right device before formatting.",
      },
      {
        question: "Before formatting a newly attached EBS volume, you run 'sudo file -s /dev/nvme1n1' and the output shows a filesystem type rather than 'data'. What does this mean?",
        options: [
          "The volume is healthy and ready to format.",
          "The device path is wrong — NVMe volumes always show 'data'.",
          "The volume already contains a filesystem. Formatting it will permanently destroy that data.",
          "You need to run mkfs first to initialise the device.",
        ],
        correctIndex: 2,
        explanation: "'data' means the device has no recognised filesystem and is safe to format. Any other output — such as a filesystem type — means existing data is present. You may have identified the wrong device, or the volume was previously used. Stop and verify before running mkfs.",
      },
      {
        question: "Why must you unmount an EBS volume (sudo umount /data) before detaching it in the AWS Console?",
        options: [
          "AWS requires the unmount API call before detach can succeed.",
          "Detaching a mounted volume can cause in-flight writes to be lost and may corrupt the filesystem.",
          "Unmounting frees the EBS storage quota so the volume can be deleted.",
          "It is optional — the AWS Console handles unmounting automatically.",
        ],
        correctIndex: 1,
        explanation: "If you detach a volume while it is still mounted, writes that are buffered but not yet flushed to disk can be lost, and the filesystem can be left in an inconsistent state. Always unmount first to ensure all data is written and the filesystem is cleanly closed.",
      },
    ],
    description:
      "Create a 1 GiB EBS gp3 volume, attach it to a running EC2 instance, identify the correct device name safely (including NVMe naming on Nitro instances), format and mount it, write a file, then cleanly detach and delete it.",
    steps: [
      "In EC2 > Volumes, choose Create Volume. Set size to 1 GiB, type gp3, and select the same Availability Zone as your running instance.",
      "Once volume status shows available, select it and choose Actions > Attach Volume.",
      "Select your instance and note the suggested device name (e.g. /dev/xvdf). On Nitro-based instances the OS presents EBS volumes as NVMe devices regardless of the name shown here.",
      "SSH into or connect to the instance.",
      "Run lsblk to list all block devices and identify your new volume:",
      "On older Xen instance types (e.g. t2): look for a device named xvdf matching the letter you chose in the console.",
      "On Nitro-based instance types (e.g. t3, m5, c5, t4g): look for a new nvme device. The root volume is typically nvme0n1. Your new 1 GiB volume will appear as the next NVMe device (e.g. nvme1n1).",
      "Confirm the size column in lsblk shows 1G for the device before proceeding — this ensures you have identified the correct disk.",
      "Set a shell variable using the device name lsblk showed you (replace nvme1n1 with the correct name): DEVICE=/dev/nvme1n1",
      "Verify the device has no existing filesystem before formatting: sudo file -s $DEVICE",
      "The output must show data (meaning no filesystem). If it shows a filesystem type, stop — you may have the wrong device.",
      "Format the volume: sudo mkfs -t xfs $DEVICE",
      "Create a mount point and mount: sudo mkdir /data && sudo mount $DEVICE /data",
      "Write a test file: echo 'hello ebs' | sudo tee /data/test.txt",
      "Read it back to confirm: cat /data/test.txt",
      "Unmount cleanly before detaching: sudo umount /data",
      "WARNING: AWS charges for all in-use public IPv4 addresses on the instance used for this exercise. See https://aws.amazon.com/vpc/pricing/ for current rates."
    ],
    costInfo: {
      estimate: "Illustrative: 1 GiB gp3 volume for under an hour plus any public IPv4 address charge on the host instance.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/ebs/pricing/ and https://aws.amazon.com/vpc/pricing/."
    },
    cleanup: [
      "Before detaching, unmount the volume inside the instance: sudo umount /data",
      "In EC2 > Volumes, select only the volume you created for this exercise.",
      "Choose Actions > Detach Volume and confirm. Wait for status to return to available.",
      "With the volume still selected, choose Actions > Delete Volume and confirm. Deletion is permanent.",
      "Do not delete volumes that were pre-existing or attached to other instances."
    ]
  },

  // ── S3 ───────────────────────────────────────────────────────────────────
  {
    id: "s3-01",
    service: "S3",
    serviceColor: "#3F8624",
    title: "Host a Static Website on S3",
    difficulty: "Beginner",
    estimatedMinutes: 30,
    objectives: [
      "Configure an S3 bucket for static website hosting and understand what 'Block all public access' controls.",
      "Write and apply a bucket policy that grants public read access to objects.",
      "Explain why the S3 website endpoint is HTTP-only and what the production-recommended alternative is.",
    ],
    prerequisites: {
      knowledge: [
        "Basic understanding of what HTML is and how web browsers request pages.",
        "Familiarity with the S3 Console (creating a bucket, uploading objects).",
        "Awareness that making a bucket public exposes its contents to anyone on the internet.",
      ],
      tools: [
        "A text editor to create a minimal index.html file locally.",
        "A web browser to verify the hosted page.",
      ],
      permissions: [
        "IAM permissions: s3:CreateBucket, s3:PutBucketWebsite, s3:PutBucketPolicy, s3:PutObject, s3:DeleteBucket, s3:DeleteObject.",
        "The IAM policy must allow s3:PutBucketPublicAccessBlock (or the account-level Block Public Access setting must permit bucket-level overrides).",
      ],
      billingWarning: "⚠️ LOW COST: S3 storage and request charges for this short exercise are typically less than a cent. Delete all objects and the bucket after the exercise to avoid ongoing storage charges.",
    },
    quiz: [
      {
        question: "You enable static website hosting on an S3 bucket and upload index.html, but visiting the website endpoint returns a 403 Forbidden error. What is the most likely cause?",
        options: [
          "Static website hosting requires a CloudFront distribution to be active.",
          "The index.html file is too large for S3 to serve directly.",
          "Block all public access is still enabled, or no bucket policy grants s3:GetObject to the public.",
          "The bucket name must match the domain name exactly for HTTP hosting to work.",
        ],
        correctIndex: 2,
        explanation: "S3 returns 403 when the requested object is not publicly readable. This happens when Block all public access is still on (overriding any bucket policy) or when no bucket policy grants s3:GetObject to Principal *. Both conditions must be met: Block Public Access disabled and a permissive bucket policy in place.",
      },
      {
        question: "Why is the S3 static website endpoint unsuitable for production use?",
        options: [
          "S3 website endpoints are only available in us-east-1.",
          "The endpoint uses HTTP only — there is no TLS/HTTPS support, so data in transit is unencrypted.",
          "S3 website hosting has a 10 MB file size limit.",
          "Bucket policies cannot be applied when static website hosting is enabled.",
        ],
        correctIndex: 1,
        explanation: "The S3 website endpoint (http://bucket.s3-website-region.amazonaws.com) does not support HTTPS. For production, the recommended approach is to keep the bucket private and serve content through Amazon CloudFront with an Origin Access Control (OAC) policy, which provides HTTPS, caching, and keeps the bucket inaccessible from the public internet directly.",
      },
      {
        question: "A bucket policy grants s3:GetObject to Principal * on a bucket. Block all public access is disabled. Which statement is true?",
        options: [
          "Only authenticated AWS users can download objects from the bucket.",
          "Any person on the internet with the object URL can download the objects.",
          "Objects are publicly listed in search engines automatically by AWS.",
          "The bucket can only be accessed from within the same AWS region.",
        ],
        correctIndex: 1,
        explanation: "Principal * in a bucket policy means any entity, including unauthenticated users. Anyone who knows or can guess an object URL can download it. This is intentional for public static websites, but should never be used for buckets containing sensitive data.",
      },
    ],
    description:
      "Learn how S3 static website hosting works by serving a simple HTML page from a bucket. WARNING: This exercise requires disabling Block all public access so content is publicly readable by anyone with the URL. Use only non-sensitive test content. For production, the recommended secure approach is to keep the bucket private and serve content through Amazon CloudFront with an Origin Access Control (OAC) policy.",
    steps: [
      "Open S3 and choose Create Bucket.",
      "Enter a globally unique bucket name (e.g. my-static-site-lab-yourname) and choose a region.",
      "Under Block Public Access settings, uncheck Block all public access. WARNING: This makes all objects you upload publicly readable on the internet. Only proceed with test content.",
      "Acknowledge the warning checkbox and create the bucket.",
      "Open the bucket > Properties > Static website hosting > Enable.",
      "Set the index document to index.html and save.",
      "Create a minimal index.html file locally (e.g. containing only: <h1>Hello from S3</h1>) and upload it to the bucket.",
      "Go to Permissions > Bucket Policy. Add a policy granting s3:GetObject to Principal * for this bucket's objects only.",
      "Copy the website endpoint URL from Properties > Static website hosting and open it in a browser.",
      "Note: the S3 website endpoint is HTTP only. For HTTPS and production use, serve through CloudFront with OAC and keep the bucket private."
    ],
    costInfo: {
      estimate: "Illustrative: storage and request costs for this short exercise are well under a cent.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/s3/pricing/."
    },
    cleanup: [
      "Open the bucket you created for this exercise.",
      "Select all objects, choose Delete, and confirm by typing permanently delete.",
      "Return to the S3 bucket list, select only the bucket you created for this exercise.",
      "Choose Delete and confirm by typing the full bucket name.",
      "Do not delete buckets you did not create in this exercise or that contain data used elsewhere.",
      "Verify the bucket no longer appears in the S3 bucket list."
    ]
  },

  {
    id: "s3-02",
    service: "S3",
    serviceColor: "#3F8624",
    title: "Enable S3 Versioning and Lifecycle Rules",
    difficulty: "Intermediate",
    estimatedMinutes: 40,
    objectives: [
      "Enable S3 versioning and explain how multiple versions of the same object key are stored independently.",
      "Distinguish between deleting an object (which creates a delete marker) and permanently deleting a specific version.",
      "Create a lifecycle rule that automatically expires noncurrent object versions to control long-term storage costs.",
    ],
    prerequisites: {
      knowledge: [
        "Familiarity with the S3 Console and basic object operations (upload, download, delete).",
        "Understanding that S3 charges for all stored data, including noncurrent versions.",
        "Completion of s3-01 or equivalent bucket creation experience.",
      ],
      tools: [
        "A text editor to create two versions of a plain text file.",
        "AWS Console access to S3.",
      ],
      permissions: [
        "IAM permissions: s3:CreateBucket, s3:PutBucketVersioning, s3:PutLifecycleConfiguration, s3:PutObject, s3:ListBucketVersions, s3:DeleteObjectVersion, s3:DeleteBucket.",
      ],
      billingWarning: "⚠️ LOW COST: Versioning stores each version separately. This exercise uses tiny text files, so charges are negligible. In production, unmanaged versioning can grow storage costs significantly — lifecycle rules exist to address this.",
    },
    quiz: [
      {
        question: "Versioning is enabled on a bucket. You upload data.txt, edit the file, then upload it again under the same key. How many objects are stored in the bucket?",
        options: [
          "One — S3 overwrites the original file with the new version.",
          "Two — both the original and the updated file are stored, each with a unique Version ID.",
          "Three — S3 also stores a backup copy automatically.",
          "Zero — versioning requires you to explicitly save each version.",
        ],
        correctIndex: 1,
        explanation: "With versioning enabled, every PUT to the same key creates a new version with a unique Version ID. The original is never overwritten. You will see both versions when you toggle 'Show versions' in the S3 console.",
      },
      {
        question: "With versioning enabled, you select data.txt in the S3 console (without enabling Show versions) and choose Delete. What happens?",
        options: [
          "The current version and all previous versions are permanently deleted.",
          "A delete marker is added as the latest version. The previous versions are still stored and are retrievable.",
          "The object is moved to the S3 Recycle Bin for 30 days.",
          "S3 blocks the deletion because versioning prevents object deletion.",
        ],
        correctIndex: 1,
        explanation: "Deleting an object in a versioned bucket without specifying a Version ID adds a delete marker, which becomes the current version and makes the object appear deleted. All previous versions remain intact and are still billed as storage. To permanently delete a version, you must explicitly delete it by its Version ID.",
      },
      {
        question: "What is the purpose of a lifecycle rule set to 'Permanently delete noncurrent versions after 30 days'?",
        options: [
          "It prevents users from uploading new versions for 30 days.",
          "It automatically deletes the current (latest) version of objects after 30 days.",
          "It permanently removes older versions that have been superseded, reducing storage costs while keeping the current version.",
          "It moves noncurrent versions to Glacier after 30 days.",
        ],
        correctIndex: 2,
        explanation: "A noncurrent version expiration rule targets only the versions that are no longer current — i.e. older versions that have been replaced by a newer upload. The current (latest) version is not affected. This keeps storage costs under control by removing versions you no longer need after a defined retention period.",
      },
    ],
    description:
      "Turn on versioning for a private bucket, upload multiple versions of a file, then create a lifecycle rule to automatically expire noncurrent versions after 30 days.",
    steps: [
      "Create a new S3 bucket. Leave Block all public access enabled — this exercise does not require public access.",
      "Open the bucket > Properties > Bucket Versioning > Enable > Save.",
      "Upload a file named data.txt with any plain text content.",
      "Edit the file locally (change its content) and upload it again using the same key: data.txt.",
      "In the Objects tab, toggle Show versions to confirm both versions are present, each with a unique Version ID.",
      "Go to Management > Lifecycle rules > Create lifecycle rule.",
      "Name the rule: expire-old-versions.",
      "Under rule scope, choose Apply to all objects in the bucket.",
      "Add the action: Permanently delete noncurrent versions of objects after 30 days.",
      "Review and create the rule.",
      "Confirm the rule appears in the Lifecycle rules list with status Enabled."
    ],
    costInfo: {
      estimate: "Illustrative: versioned storage is charged per total GB stored across all versions.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/s3/pricing/."
    },
    cleanup: [
      "Open the bucket > Management > Lifecycle rules. Select only the rule you created in this exercise and delete it. Do not delete rules you did not create.",
      "In the Objects tab, enable Show versions. Select all object versions and delete markers, then permanently delete them.",
      "Once the bucket is empty, go to the S3 bucket list, select the bucket you created for this exercise, and delete it by confirming with its bucket name.",
      "Do not delete buckets shared with other exercises or containing data used elsewhere."
    ]
  },

  // ── Lambda ────────────────────────────────────────────────────────────────
  {
    id: "lambda-01",
    service: "Lambda",
    serviceColor: "#FF9900",
    title: "Write and Invoke Your First Lambda Function",
    difficulty: "Beginner",
    estimatedMinutes: 20,
    objectives: [
      "Understand the Lambda execution model: how the handler receives an event object and returns a response.",
      "Create, deploy, and test a Python Lambda function entirely from the AWS Console.",
      "Locate and read Lambda execution logs in CloudWatch Log Groups.",
    ],
    prerequisites: {
      knowledge: [
        "Basic Python syntax: functions, dictionaries, f-strings.",
        "Conceptual understanding of serverless computing — no servers to provision or manage.",
        "Awareness that Lambda functions run in response to events.",
      ],
      tools: [
        "AWS Console with access to Lambda and CloudWatch.",
        "No local development environment required for this exercise.",
      ],
      permissions: [
        "IAM permissions: lambda:CreateFunction, lambda:UpdateFunctionCode, lambda:InvokeFunction, lambda:DeleteFunction.",
        "iam:CreateRole and iam:AttachRolePolicy to allow Lambda to create its execution role, or a pre-existing Lambda execution role.",
        "logs:DescribeLogGroups, logs:DescribeLogStreams, logs:GetLogEvents to read CloudWatch logs.",
      ],
      billingWarning: "⚠️ VERY LOW COST: Lambda charges per invocation and per GB-second of compute. A single test invocation costs a fraction of a cent and is typically covered by the Lambda always-free tier. No ongoing charges after the function is deleted.",
    },
    quiz: [
      {
        question: "A Lambda function's handler is defined as 'def handler(event, context)'. Where does the 'event' parameter come from?",
        options: [
          "It is a fixed dictionary defined by AWS with standard fields like 'region' and 'account'.",
          "It is the JSON payload passed by whoever or whatever invoked the function — in this exercise, the test event you configured.",
          "It is the function's environment variables, accessible as key-value pairs.",
          "It is the CloudWatch log stream object for the current invocation.",
        ],
        correctIndex: 1,
        explanation: "The event object is the input payload delivered to the function when it is invoked. When you invoke from the console using a test event, that JSON becomes the event dictionary. When triggered by S3, API Gateway, or other services, those services populate the event with their own structured data.",
      },
      {
        question: "You update the handler code in the console editor but forget to click 'Deploy'. What happens when you run the test?",
        options: [
          "The console automatically deploys before running the test.",
          "The test runs against the last deployed version of the code — your edits are not yet live.",
          "Lambda returns a syntax error because the code has not been validated.",
          "The function is disabled until you click Deploy.",
        ],
        correctIndex: 1,
        explanation: "The console editor is a local editing surface. Changes only take effect when you click Deploy, which packages and uploads the new code to Lambda. Running a test before deploying executes the previously deployed version.",
      },
      {
        question: "Where do calls to print() inside a Lambda function send their output?",
        options: [
          "To the Lambda function's return value, appended after the response body.",
          "Nowhere — print() is not supported inside Lambda functions.",
          "To Amazon CloudWatch Logs, in the log group /aws/lambda/<function-name>.",
          "To an S3 bucket named after the function.",
        ],
        correctIndex: 2,
        explanation: "Lambda automatically captures stdout and stderr from each invocation and sends them to CloudWatch Logs. Each function gets a log group named /aws/lambda/<function-name>, with individual log streams per invocation container. This is the primary way to debug Lambda functions.",
      },
    ],
    description:
      "Create a Python Lambda function in the console, invoke it with a test event, and inspect the CloudWatch Logs output.",
    steps: [
      "Open Lambda > Functions > Create function > Author from scratch.",
      "Name: hello-lab-world. Runtime: Python 3.12.",
      "Under Permissions, choose Create a new role with basic Lambda permissions. Note the role name — you will need it for cleanup.",
      "Choose Create function.",
      "Replace the default handler code with the following, then click Deploy:",
      "def handler(event, context):",
      "    name = event.get('name', 'World')",
      "    print(f'Invoked with name: {name}')",
      "    return {'statusCode': 200, 'body': f'Hello, {name}!'}",
      "Choose Test > Create new test event. Name: TestEvent.",
      "Payload: {\"name\": \"AWS Learner\"}",
      "Run the test and confirm the response shows statusCode 200.",
      "Open CloudWatch > Log groups > /aws/lambda/hello-lab-world to review the full log stream."
    ],
    costInfo: {
      estimate: "Illustrative: a single test invocation costs a fraction of a cent.",
      freetier: "Check https://aws.amazon.com/free/ — Lambda has an always-free tier but limits and terms vary. See https://aws.amazon.com/free/",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/lambda/pricing/."
    },
    cleanup: [
      "Open Lambda > Functions, select hello-lab-world (the function you created), and choose Actions > Delete. Confirm deletion.",
      "Open IAM > Roles. Find the execution role auto-created for this function (noted during setup). Verify it is not attached to any other function or service, then delete it. Do not delete roles shared with other resources.",
      "Open CloudWatch > Log groups. Find /aws/lambda/hello-lab-world. Select it and choose Actions > Delete log group. Confirm deletion.",
      "Verify the function, role, and log group no longer appear in their respective consoles."
    ]
  },

  {
    id: "lambda-02",
    service: "Lambda",
    serviceColor: "#FF9900",
    title: "Trigger Lambda from an S3 Event",
    difficulty: "Intermediate",
    estimatedMinutes: 50,
    objectives: [
      "Configure an S3 event notification to invoke a Lambda function automatically on object upload.",
      "Parse the S3 event structure inside a Lambda handler to extract the bucket name and object key.",
      "Explain the recursive invocation risk and how to avoid it when Lambda writes to the same bucket that triggers it.",
    ],
    prerequisites: {
      knowledge: [
        "Completion of lambda-01: you should understand Lambda handlers, test events, and CloudWatch Logs.",
        "Completion of s3-01 or equivalent: familiarity with S3 bucket creation and object uploads.",
        "Basic Python: for-loops and dictionary access.",
      ],
      tools: [
        "AWS Console with access to Lambda, S3, IAM, and CloudWatch.",
        "Any file to upload as a trigger test (even a small text file).",
      ],
      permissions: [
        "IAM permissions for Lambda: lambda:CreateFunction, lambda:AddPermission, lambda:DeleteFunction.",
        "IAM permissions for S3: s3:CreateBucket, s3:PutBucketNotification, s3:PutObject, s3:DeleteObject, s3:DeleteBucket.",
        "The Lambda execution role must include s3:GetObject on the trigger bucket so the function can read the uploaded object if needed.",
      ],
      billingWarning: "⚠️ LOW COST / RISK OF RUNAWAY CHARGES: If Lambda writes an object back to the same bucket that triggers it, the function invokes itself in an infinite loop. This generates rapid, compounding Lambda and S3 charges. The exercise includes an explicit warning — read it carefully before saving the trigger.",
    },
    quiz: [
      {
        question: "Your Lambda function logs the object key from each S3 event. After uploading a file, you check CloudWatch but see no log entries. What should you check first?",
        options: [
          "Whether the Lambda function has enough memory allocated.",
          "Whether the S3 event notification trigger is correctly configured and points to the right bucket and function.",
          "Whether the uploaded file is larger than 5 MB.",
          "Whether the CloudWatch log group was manually created before the first invocation.",
        ],
        correctIndex: 1,
        explanation: "If Lambda is never invoked, no logs are generated. The most common cause is a misconfigured trigger — wrong bucket, wrong event type, or the trigger was not saved. Verify the trigger appears in the function's Configuration > Triggers tab and that the event type is 'All object create events'.",
      },
      {
        question: "What happens if a Lambda function triggered by s3:ObjectCreated also writes a new object to the same S3 bucket?",
        options: [
          "Nothing unusual — S3 ignores events from Lambda-originated uploads.",
          "The function is invoked again by its own output, potentially creating an infinite loop with escalating charges.",
          "Lambda automatically detects the loop and stops after 10 invocations.",
          "S3 queues the new event and delivers it only after the current invocation completes.",
        ],
        correctIndex: 1,
        explanation: "Every object created in the bucket triggers the notification again, including objects written by the Lambda function itself. This creates a feedback loop — each invocation writes an object, triggering another invocation, and so on. AWS does not automatically stop this. Use a different output bucket, a key prefix filter on the trigger, or a conditional check inside the function to prevent it.",
      },
      {
        question: "In the S3 event payload received by Lambda, where is the uploaded object's key located?",
        options: [
          "event['key']",
          "event['s3']['object']['key']",
          "event['Records'][0]['s3']['object']['key']",
          "event['bucket']['object']['name']",
        ],
        correctIndex: 2,
        explanation: "S3 delivers events as a Records array — each record represents one S3 event. The object key is nested at event['Records'][0]['s3']['object']['key']. The exercise handler iterates over all records with a for-loop to handle cases where a single event delivery contains multiple records.",
      },
    ],
    description:
      "Configure an S3 bucket to invoke a Lambda function whenever a new object is uploaded, then verify the function logs the object key to CloudWatch.",
    steps: [
      "Create a new S3 bucket named trigger-bucket-yourname (keep Block all public access enabled).",
      "Open Lambda > Create function > Author from scratch. Name: s3-event-logger. Runtime: Python 3.12.",
      "Note the execution role name created for this function.",
      "Replace the default handler code with the following, then click Deploy:",
      "import json",
      "def handler(event, context):",
      "    for record in event.get('Records', []):",
      "        key = record['s3']['object']['key']",
      "        print(f'New object uploaded: {key}')",
      "    return {'statusCode': 200}",
      "In the function's Configuration > Triggers, choose Add trigger > S3.",
      "Select trigger-bucket-yourname. Event types: All object create events.",
      "WARNING: Acknowledge the recursive invocation warning. Ensure this function does not write objects back to the same bucket — doing so causes an infinite loop and unexpected charges.",
      "Save the trigger.",
      "Upload any file to trigger-bucket-yourname.",
      "Open CloudWatch > Log groups > /aws/lambda/s3-event-logger and confirm the uploaded object key appears in the logs."
    ],
    costInfo: {
      estimate: "Illustrative: a single upload and invocation costs a fraction of a cent.",
      freetier: "Check https://aws.amazon.com/free/ — Lambda and S3 each have free tier offers; terms vary by account type.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/lambda/pricing/ and https://aws.amazon.com/s3/pricing/."
    },
    cleanup: [
      "In the Lambda function's Configuration > Triggers, select the S3 trigger you added and remove it.",
      "Open the S3 bucket trigger-bucket-yourname you created for this exercise. Delete all objects, then delete the bucket by confirming its name. Do not delete buckets you did not create here.",
      "Open Lambda > Functions, select s3-event-logger, and delete it.",
      "Open IAM > Roles. Find only the execution role auto-created for s3-event-logger. Verify it is not used elsewhere, then delete it.",
      "Open CloudWatch > Log groups. Delete /aws/lambda/s3-event-logger.",
      "Verify all resources (trigger, bucket, function, role, log group) are removed before closing the console."
    ]
  },

  // ── VPC ───────────────────────────────────────────────────────────────────
  {
    id: "vpc-01",
    service: "VPC",
    serviceColor: "#8C4FFF",
    title: "Build a Custom VPC with Public and Private Subnets",
    difficulty: "Intermediate",
    estimatedMinutes: 60,
    objectives: [
      "Design a two-tier VPC with a public subnet (internet-routable via an Internet Gateway) and a private subnet (no direct internet route).",
      "Explain the role of a route table and how subnet associations control which subnets are public or private.",
      "Verify internet connectivity from an EC2 instance in the public subnet.",
    ],
    prerequisites: {
      knowledge: [
        "Basic understanding of IP addressing and CIDR notation (e.g. what /16 and /24 mean).",
        "Familiarity with the concept of a network gateway and routing.",
        "Completion of ec2-01 recommended — you will launch an EC2 instance inside the VPC.",
      ],
      tools: [
        "AWS Console with access to VPC and EC2.",
        "EC2 Instance Connect or an SSH client to test connectivity from inside the instance.",
      ],
      permissions: [
        "IAM permissions: ec2:CreateVpc, ec2:CreateSubnet, ec2:CreateInternetGateway, ec2:AttachInternetGateway, ec2:CreateRouteTable, ec2:CreateRoute, ec2:AssociateRouteTable, ec2:RunInstances, ec2:TerminateInstances, ec2:DeleteVpc (and related Describe/Delete permissions).",
      ],
      billingWarning: "⚠️ BILLABLE: VPCs, subnets, route tables, and Internet Gateways are free. The EC2 instance launched inside the VPC and its public IPv4 address incur charges. Terminate the instance and release any Elastic IP immediately after the exercise.",
    },
    quiz: [
      {
        question: "What makes the lab-public subnet 'public' after you create it?",
        options: [
          "Naming the subnet 'public' in the console automatically configures it for internet access.",
          "Public subnets must be in us-east-1 to have internet access.",
          "A route table associated with the subnet contains a route for 0.0.0.0/0 pointing to the Internet Gateway.",
          "Enabling 'Auto-assign public IP' on the subnet makes it public.",
        ],
        correctIndex: 2,
        explanation: "A subnet is only 'public' in the sense that its associated route table has a route directing internet-bound traffic (0.0.0.0/0) to an Internet Gateway. Without that route, even a subnet with a public IP assignment cannot send or receive internet traffic. The name and auto-assign IP setting alone do not create a route.",
      },
      {
        question: "The lab-private subnet uses the main route table, which has no IGW route. An EC2 instance launched in that subnet tries to reach the internet. What happens?",
        options: [
          "Traffic is routed through the public subnet automatically.",
          "The traffic is dropped because there is no route to the internet in the main route table.",
          "AWS assigns a temporary public IP to allow internet access.",
          "The instance uses the IGW from the public subnet via VPC peering.",
        ],
        correctIndex: 1,
        explanation: "Route tables are evaluated per subnet. The main route table has only a local route (10.0.0.0/16 → local). There is no default route to an IGW, so any packet destined for an IP outside the VPC CIDR has no matching route and is dropped. This is what makes the private subnet private.",
      },
      {
        question: "You want to allow instances in the private subnet to initiate outbound internet connections (e.g. to download updates) without being directly reachable from the internet. What resource should you add?",
        options: [
          "A second Internet Gateway attached to the private subnet.",
          "A NAT Gateway in the public subnet, with a route in the private subnet's route table pointing 0.0.0.0/0 to the NAT Gateway.",
          "A VPC Peering connection to a public VPC.",
          "An Elastic IP attached directly to the private instance.",
        ],
        correctIndex: 1,
        explanation: "A NAT Gateway sits in the public subnet and allows private subnet instances to initiate outbound connections while preventing inbound connections from the internet. The private subnet's route table gets a 0.0.0.0/0 route to the NAT Gateway, not the IGW. Note: NAT Gateways incur charges — this is not part of the current exercise.",
      },
    ],
    description:
      "Design a two-tier network: a public subnet with an Internet Gateway for web-facing resources, and a private subnet isolated from direct internet access.",
    steps: [
      "Open VPC > Your VPCs > Create VPC. Choose VPC only.",
      "Name: lab-vpc. IPv4 CIDR: 10.0.0.0/16. Leave IPv6 and tenancy as defaults.",
      "Open Subnets > Create subnet. VPC: lab-vpc.",
      "Subnet 1 — Name: lab-public, choose an AZ (e.g. us-east-1a), CIDR: 10.0.1.0/24.",
      "Subnet 2 — Name: lab-private, same AZ, CIDR: 10.0.2.0/24.",
      "Open Internet Gateways > Create internet gateway. Name: lab-igw. Attach it to lab-vpc.",
      "Open Route Tables > Create route table. Name: lab-public-rt. VPC: lab-vpc.",
      "Select lab-public-rt > Routes > Edit routes > Add route: Destination 0.0.0.0/0, Target: lab-igw. Save.",
      "Select lab-public-rt > Subnet associations > Edit > Associate lab-public subnet.",
      "Verify lab-private subnet still uses the main route table, which has no IGW route.",
      "In EC2, launch a t2.micro into lab-public. Under Auto-assign public IP, choose Enable.",
      "WARNING: AWS charges for all in-use public IPv4 addresses (since February 2024). This charge applies as soon as the instance starts. See https://aws.amazon.com/vpc/pricing/ for current rates.",
      "Connect to the instance and confirm internet access: ping -c 3 amazon.com"
    ],
    costInfo: {
      estimate: "Illustrative: VPC, subnets, route tables, and the IGW are free. EC2 compute and public IPv4 address charges apply.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/vpc/pricing/ and https://aws.amazon.com/ec2/pricing/."
    },
    cleanup: [
      "Terminate any EC2 instances you launched into lab-vpc for this exercise. Wait for terminated status.",
      "If any Elastic IPs were allocated during this exercise: go to EC2 > Elastic IPs, select only those you allocated here, and choose Release. Do not release Elastic IPs belonging to other resources.",
      "Open VPC > Internet Gateways. Select lab-igw, choose Actions > Detach from VPC, confirm, then delete it.",
      "Open Route Tables. Select lab-public-rt, remove its subnet associations, then delete it. Do not delete the main route table — it is removed automatically when the VPC is deleted.",
      "Open Subnets. Verify no other resources depend on lab-public or lab-private, then delete them.",
      "Open Your VPCs. Select lab-vpc. Choose Actions > Delete VPC. Review the list of resources AWS will also delete — confirm only resources from this exercise are listed before proceeding.",
      "Verify lab-vpc no longer appears in the VPC list."
    ]
  },

  {
    id: "vpc-02",
    service: "VPC",
    serviceColor: "#8C4FFF",
    title: "Configure Security Groups and NACLs",
    difficulty: "Intermediate",
    estimatedMinutes: 45,
    objectives: [
      "Explain the difference between stateful Security Groups and stateless Network ACLs, and when each evaluation occurs.",
      "Configure a custom NACL with both inbound and outbound rules, including ephemeral port allowances required by stateless evaluation.",
      "Demonstrate a NACL DENY rule overriding a Security Group ALLOW rule by rule number precedence.",
    ],
    prerequisites: {
      knowledge: [
        "Completion of vpc-01: you need a VPC with a public subnet and Internet Gateway.",
        "Understanding of TCP ports (22 for SSH, 80 for HTTP) and what ephemeral ports are.",
        "Awareness that Security Groups track connection state while NACLs evaluate each packet independently.",
      ],
      tools: [
        "AWS Console with access to VPC and EC2.",
        "A web browser to test HTTP connectivity.",
        "An SSH client or EC2 Instance Connect.",
      ],
      permissions: [
        "IAM permissions: ec2:CreateSecurityGroup, ec2:AuthorizeSecurityGroupIngress, ec2:CreateNetworkAcl, ec2:CreateNetworkAclEntry, ec2:ReplaceNetworkAclAssociation, ec2:DeleteNetworkAcl, ec2:DeleteSecurityGroup, ec2:RunInstances, ec2:TerminateInstances.",
      ],
      billingWarning: "⚠️ BILLABLE: Security groups and NACLs are free. The EC2 instance and its public IPv4 address incur charges. Terminate the instance immediately after the exercise.",
    },
    quiz: [
      {
        question: "A Security Group allows inbound TCP port 80. No explicit outbound rule for port 80 response traffic exists. Can the web server send responses back to clients?",
        options: [
          "No — Security Groups require matching outbound rules for every inbound connection.",
          "Yes — Security Groups are stateful. When an inbound connection is allowed, return traffic is automatically permitted without a separate outbound rule.",
          "Only if the default outbound rule (allow all) is still present.",
          "Only if the client's IP is also added to the inbound rules.",
        ],
        correctIndex: 1,
        explanation: "Security Groups are stateful. They track active connections, so return traffic for an established connection is automatically allowed regardless of outbound rules. This is different from NACLs, which are stateless and evaluate each packet direction independently.",
      },
      {
        question: "You create a custom NACL and associate it with a subnet. SSH immediately stops working, even though the Security Group still allows port 22. Why?",
        options: [
          "Security Groups are overridden by NACLs whenever a custom NACL exists.",
          "A newly created custom NACL has a default DENY ALL rule for both inbound and outbound traffic. No allow rules have been added yet.",
          "NACLs only take effect after the EC2 instance is rebooted.",
          "Port 22 requires an explicit allow in both the Security Group and the NACL, and Security Groups cannot allow SSH.",
        ],
        correctIndex: 1,
        explanation: "Unlike the default NACL (which allows all traffic), a newly created custom NACL starts with a single rule: DENY ALL. Any subnet associated with it immediately loses all connectivity. You must add explicit ALLOW rules for every port and direction you need before associating it with a production subnet.",
      },
      {
        question: "In a NACL, you have Rule 100 ALLOW HTTP (port 80) and Rule 90 DENY HTTP (port 80). Which rule takes effect for inbound HTTP traffic?",
        options: [
          "Rule 100, because ALLOW rules always take precedence over DENY rules.",
          "Both rules apply, so the traffic is partially allowed.",
          "Rule 90 DENY, because NACL rules are evaluated in ascending numeric order and the first match wins.",
          "Neither — conflicting rules cancel each other out and traffic is dropped.",
        ],
        correctIndex: 2,
        explanation: "NACLs evaluate rules in ascending numeric order and stop at the first match. Rule 90 is evaluated before Rule 100. Because Rule 90 is a DENY for HTTP and it matches first, the traffic is denied — Rule 100 is never reached. This is the mechanism used in the exercise to demonstrate overriding an ALLOW with a lower-numbered DENY.",
      },
    ],
    description:
      "Compare stateful Security Groups with stateless Network ACLs by applying both to an EC2 instance and testing allow and deny rules.",
    steps: [
      "Use lab-vpc from vpc-01, or create a fresh VPC with a public subnet and Internet Gateway following the same steps.",
      "Open EC2 > Security Groups > Create security group. Name: lab-web-sg. VPC: lab-vpc.",
      "Add inbound rules to lab-web-sg: TCP port 22 (SSH) from your IP only; TCP port 80 (HTTP) from 0.0.0.0/0. WARNING: The port 80 rule is intentionally broad for this demonstration. In production, restrict to known IPs or a load balancer security group.",
      "Launch a t2.micro instance in the public subnet with lab-web-sg assigned.",
      "WARNING: AWS charges for all in-use public IPv4 addresses. See https://aws.amazon.com/vpc/pricing/ for current rates.",
      "Connect to the instance and install a web server: sudo dnf install -y httpd && sudo systemctl start httpd",
      "Confirm you can reach the instance public IP on port 80 in your browser.",
      "Open VPC > Network ACLs > Create network ACL. Name: lab-nacl. VPC: lab-vpc.",
      "A newly created custom NACL denies all traffic by default. Add allow rules before associating it with the subnet.",
      "Select lab-nacl > Inbound rules > Edit inbound rules. Add the following ALLOW rules:",
      "  Rule 100: Type SSH (22), Source: your IP address /32, Allow — permits your SSH access.",
      "  Rule 110: Type HTTP (80), Source: 0.0.0.0/0, Allow — permits web traffic.",
      "  Rule 120: Type Custom TCP, Port range 1024-65535, Source: 0.0.0.0/0, Allow — permits return traffic (ephemeral ports, required because NACLs are stateless).",
      "Select lab-nacl > Outbound rules > Edit outbound rules. Add the following ALLOW rules:",
      "  Rule 100: Type HTTP (80), Destination: 0.0.0.0/0, Allow.",
      "  Rule 110: Type HTTPS (443), Destination: 0.0.0.0/0, Allow.",
      "  Rule 120: Type Custom TCP, Port range 1024-65535, Destination: 0.0.0.0/0, Allow — permits return traffic to clients.",
      "Select lab-nacl > Subnet associations > Edit > Associate the public subnet.",
      "Confirm that SSH (port 22) and HTTP (port 80) still work as expected.",
      "Now demonstrate the DENY: edit inbound rules, add Rule 90: Type HTTP (80), Source 0.0.0.0/0, DENY. Rule 90 evaluates before Rule 110 and blocks HTTP.",
      "Confirm port 80 is blocked in your browser. SSH should still work (Rule 100 is unaffected).",
      "Remove inbound Rule 90 and confirm port 80 works again — the security group allow was unchanged throughout."
    ],
    costInfo: {
      estimate: "Illustrative: Security groups and NACLs are free. EC2 compute and public IPv4 address charges apply.",
      freetier: "Check https://aws.amazon.com/free/ — Free Tier eligibility and limits vary by account type and region.",
      note: "All cost information is illustrative only. Verify current pricing at https://aws.amazon.com/ec2/pricing/ and https://aws.amazon.com/vpc/pricing/."
    },
    cleanup: [
      "Terminate the EC2 instance you launched for this exercise.",
      "Open VPC > Network ACLs. Select lab-nacl. First disassociate it from the subnet (Subnet associations > Edit > remove association). Then delete lab-nacl. Do not delete the default network ACL.",
      "Open EC2 > Security Groups. Select lab-web-sg. Verify no running instances or other resources still reference it, then delete it. Do not delete the default security group.",
      "If you created a fresh VPC for this exercise, clean up its IGW, route table, subnets, and VPC following the steps in vpc-01 cleanup.",
      "Do not delete shared VPC resources (lab-vpc, lab-public subnet, lab-igw) if you plan to reuse them in other exercises."
    ]
  }

];

export const SERVICES = ["EC2", "S3", "Lambda", "VPC"];

export const SERVICE_META = {
  EC2:    { color: "#FF9900", icon: "🖥️",  label: "EC2" },
  S3:     { color: "#3F8624", icon: "🪣",   label: "S3" },
  Lambda: { color: "#FF9900", icon: "λ",    label: "Lambda" },
  VPC:    { color: "#8C4FFF", icon: "🔒",   label: "VPC" }
};
