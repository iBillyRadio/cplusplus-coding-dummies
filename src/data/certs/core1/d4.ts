import type { Domain } from '../types';

export const d4: Domain = {
  n: 4, name: 'Virtualization and cloud computing', weight: 11, kid: 'Computers inside computers, and computers you rent.',
  lessons: [
    {
      code: '4.1', name: 'Virtual machines and containers',
      story: 'Imagine a big house with one family in it. Most rooms are empty. Now you put walls in and make four apartments. Each has its own door, kitchen and key. A virtual machine is such an apartment: a computer that lives inside another computer and thinks it is alone.',
      parts: [
        { h: 'The words', rows: [
          ['Host', 'The real computer.'],
          ['Virtual machine (VM)', 'The guest: a computer made of software with its own operating system.'],
          ['Hypervisor', 'The program that makes the VMs and shares out CPU, memory and drives.'],
          ['Snapshot', 'A saved state of a VM you can go back to. Handy before a risky change, but not a backup.'],
        ] },
        { h: 'What VMs are good for', rows: [
          ['Sandbox', 'A closed play area. You try an unknown program there and throw the VM away afterwards.'],
          ['Test development', 'Developers test their program on many systems without buying many computers.'],
          ['Application virtualization', 'Only one program is packed up with everything it needs and runs apart from the rest.'],
          ['Legacy software / OS', 'An old program that needs an old system runs on in a VM. Keep it off the internet, because it gets no updates.'],
          ['Cross-platform virtualization', 'Use programs of another system, for example Windows on a Mac or Linux on Windows.'],
        ] },
        { h: 'Two kinds of hypervisor', rows: [
          ['Type 1', 'Runs directly on the hardware, also called bare metal. Fast, for servers. Examples: VMware ESXi, Microsoft Hyper-V, Proxmox VE. Hyper-V counts as type 1 even when you turn it on in Windows 11, because it slides under Windows.'],
          ['Type 2', 'Runs as a program on a normal operating system. For testing at your desk. Examples: Oracle VirtualBox, VMware Workstation, Parallels Desktop.'],
        ] },
        { h: 'What it needs', rows: [
          ['CPU and RAM', 'Virtualization turned on in UEFI (Intel VT-x or AMD-V) and enough memory for the host and all guests together.'],
          ['Security', 'Update every VM like a real computer. Also protect the hypervisor: whoever breaks out of a VM (VM escape) reaches the others. Delete forgotten VMs (VM sprawl).'],
          ['Network', 'Bridged: the VM is like its own device in the network. NAT: it hides behind the host. Host-only: it only talks with the host and other VMs there.'],
          ['Storage', 'Each VM is a set of large files. Plan enough fast space, best on SSDs or a SAN.'],
        ] },
        { h: 'Desktops and containers', rows: [
          ['Desktop virtualization', 'The desktop runs somewhere else, the user only sees the picture of it.'],
          ['VDI', 'Virtual desktop infrastructure: the company runs all desktops on its servers. The data stays there, even if a laptop is stolen. In the cloud this is called desktop as a service.'],
          ['Containers', 'Pack a program with its parts, but share the kernel (the core) of the host system. Small, start in seconds. Examples: Docker, and Kubernetes to manage many of them.'],
        ] },
      ],
      trick: 'Type 1 = first on the metal. Type 2 = second, on top of the system. VM = own apartment, container = own locker in the same room.',
      job: 'A mail attachment looks strange. The security team opens it in a sandbox VM without network and watches what it does.',
      trap: 'A container has no operating system core of its own, a VM has one. That is why a Linux container can not simply run on the Windows core.',
      needs: ['core1/3.5', 'core1/2.6'],
      qs: [
        { q: 'A student wants to try Linux on a Windows 11 laptop without deleting anything. What is the BEST way?', a: ['A type 2 hypervisor on Windows', 'A type 1 hypervisor on the drive', 'A second graphics card for Linux', 'A RAID 1 with a second drive'], why: 'A type 2 hypervisor runs as a program on Windows. Putting a type 1 hypervisor directly on the drive would replace the system.' },
        { q: 'A data center wants to run 40 servers on a few strong computers with little loss of speed. What fits BEST?', a: ['A type 1 hypervisor', 'A type 2 hypervisor', 'Application virtualization', 'A sandbox on each PC'], why: 'Type 1 runs directly on the hardware and is made for servers. Type 2 needs a normal operating system underneath, which costs speed.' },
        { q: 'What is the main difference between a container and a virtual machine?', a: ['The container shares the kernel of the host', 'The container always needs its own hardware', 'The container runs a full guest system', 'The container can only store backup files'], why: 'Containers use the core of the host system and are small because of that. A VM has a full operating system of its own.' },
        { q: 'A company wants no data to be on stolen laptops. Employees should still have their full Windows desktop. What fits?', a: ['VDI', 'NTP', 'RAID 6', 'ECC'], why: 'With VDI the desktop runs on the server and only the picture is sent. RAID protects against broken drives, not against theft.' },
        { q: 'A VM should appear in the office network like its own PC and get an address from the normal DHCP server. Which network mode do you choose?', a: ['Bridged', 'NAT', 'Host-only', 'Loopback'], why: 'In bridged mode the VM is directly in the network. With NAT it hides behind the address of the host.' },
        { q: 'An important old program only runs on a system that gets no more updates. How do you keep using it with the LEAST risk?', a: ['In a VM without internet access', 'On a laptop with guest Wi-Fi', 'On the main mail server', 'In a VM with a public address'], why: 'The VM keeps the old system apart, and without internet it is hard to attack. A public address would be the opposite.' },
        { q: 'A PC with 16 GB RAM runs three VMs with 6 GB each. Everything becomes very slow. Why?', a: ['The VMs want more RAM than there is', 'The VMs need three network cables', 'The VMs share one snapshot file', 'The VMs run with too many updates'], why: 'Three times 6 GB is 18 GB, and the host needs some as well. So the computer moves data to the slow drive.' },
        { q: 'Before a risky update of a VM you want to be able to go back in a minute. What do you do?', a: ['Make a snapshot', 'Start a container', 'Set up a load balancer', 'Turn off virtualization'], why: 'A snapshot keeps the state before the update. For the long term you still need a real backup.' },
      ],
    },
    {
      code: '4.2', name: 'Cloud: kinds, services and properties',
      story: 'The cloud is not in the sky. It is somebody else\'s computer that you rent, like a bicycle at the station. You pay for the time you ride. If a hundred friends come, you rent a hundred bicycles. And if one is broken, you take the next one.',
      parts: [
        { h: 'Who uses it?', rows: [
          ['Public cloud', 'Open for everybody who pays: Amazon Web Services, Microsoft Azure, Google Cloud.'],
          ['Private cloud', 'Only for one company. Most control, but also most work and cost.'],
          ['Hybrid cloud', 'Private and public connected. For example secret data at home, the website outside.'],
          ['Community cloud', 'Shared by several organizations with the same needs, for example hospitals or offices of a state.'],
        ] },
        { h: 'What do you rent?', rows: [
          ['IaaS', 'Infrastructure as a service: you rent empty servers, storage and networks. You look after the operating system and programs yourself. Like an empty apartment.'],
          ['PaaS', 'Platform as a service: the system is ready, you bring only your program and data. For developers. Like a kitchen where you cook.'],
          ['SaaS', 'Software as a service: a finished program in the browser, such as Microsoft 365 or Gmail. Like a meal in a restaurant.'],
        ] },
        { h: 'What makes a cloud a cloud', rows: [
          ['Shared resources', 'Many customers use the same hardware. Cheap.'],
          ['Dedicated resources', 'Hardware only for you. Costs more, but steady speed and strict separation.'],
          ['Metered utilization', 'You pay for what is measured: hours, storage, traffic. Like water at home.'],
          ['Ingress / egress', 'Data going into the cloud and data going out. In is often free, out often costs money.'],
          ['Elasticity', 'Grows and shrinks by itself with the need.'],
          ['Availability', 'How much of the time it works. 99.9 percent still means almost 9 hours of failure in a year.'],
          ['File synchronization', 'The same files on all devices. A change here appears there.'],
          ['Multitenancy', 'Many customers (tenants) live on the same system, but do not see each other\'s data.'],
        ] },
        { h: 'Who is responsible?', t: 'With IaaS you patch the operating system. With PaaS and SaaS the provider does. But your data, your user accounts and who gets access are always your job.' },
      ],
      trick: 'I = I do a lot. P = I bring my Program. S = Simply use it. Egress = Exit.',
      job: 'A boss asks why the cloud bill is so high. You see: every night a full copy is downloaded. That is egress, and it costs.',
      trap: 'Synchronization is not a backup: a deleted file is deleted everywhere. And hybrid means private plus public, not simply two providers.',
      needs: ['core1/4.1'],
      qs: [
        { q: 'A company wants to use email and office programs in the browser and take care of no servers. Which model is this?', a: ['SaaS', 'PaaS', 'IaaS', 'VDI'], why: 'SaaS is finished software. With PaaS you would bring your own program, with IaaS you would even look after the operating system.' },
        { q: 'Developers want to run their own web app without patching an operating system. What fits BEST?', a: ['PaaS', 'IaaS', 'SaaS', 'A private LAN'], why: 'PaaS gives a ready platform for your own program. With IaaS the team would have to patch the system itself.' },
        { q: 'A clinic keeps patient data in its own data center, but runs its website at a public provider. Both are connected. Which model?', a: ['Hybrid cloud', 'Public cloud', 'Private cloud', 'Community cloud'], why: 'Private and public connected together is hybrid. A community cloud would be shared by several clinics.' },
        { q: 'At holiday time a shop automatically gets more servers, afterwards fewer again. What is this property called?', a: ['Elasticity', 'Multitenancy', 'Availability', 'Synchronization'], why: 'Elasticity means growing and shrinking with the need. Availability only says how reliably it works.' },
        { q: 'The cloud bill has a high item called egress. What does it mean?', a: ['Data that left the cloud', 'Data that was uploaded', 'Users who signed out', 'Servers that were deleted'], why: 'Egress is traffic out of the cloud, and many providers charge for it. Uploading is ingress and often free.' },
        { q: 'Several universities build a cloud together because they have the same rules for research data. Which model is it?', a: ['Community cloud', 'Public cloud', 'Private cloud', 'Hybrid cloud'], why: 'A community cloud is shared by organizations with common needs. A public one is open to everybody.' },
        { q: 'A company rents virtual servers as IaaS. A security gap in the operating system becomes known. Who must install the update?', a: ['The company that rents the servers', 'The provider of the cloud', 'The maker of the hypervisor', 'The internet provider'], why: 'With IaaS the customer looks after the operating system. With SaaS it would be the provider.' },
        { q: 'A customer is worried that others on the same cloud hardware slow down its system. What should it order?', a: ['Dedicated resources', 'File synchronization', 'Shared resources', 'Metered utilization'], why: 'Dedicated hardware is used by one customer only. Shared resources are cheaper, but exactly the cause of the worry.' },
      ],
    },
  ],
};
