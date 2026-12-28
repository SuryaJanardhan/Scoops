import { readCourse } from '../../packages/core/src/course-data.mjs'

export const cnGroups = readCourse(`
# Network Foundations
## Core Concepts
? Which design reserves capacity for a session? | Circuit switching | Connectionless packet forwarding | Best-effort statistical multiplexing | A circuit dedicates capacity for its lifetime.
? Where do end hosts normally enter the network? | The edge | The transit core | The application queue | Access networks connect end systems to the rest of the network.
? Why can packet delay vary on a shared link? | Queues grow and drain with competing traffic | Propagation speed doubles each time | Every packet reserves a fixed channel | Statistical sharing produces changing queue lengths.
### circuit-packet-switching | Circuit Switching vs Packet Switching
Picture two roommates, A and B, sharing a single 10 Mb/s driveway to mail boxes of files. When B is asleep and A needs 8 Mb/s, reserving half the driveway strictly for B forces A to sit idle half the time. When both rush out at once with 12 Mb/s of boxes, a shared driveway stays busy at 10 Mb/s while the extra 2 Mb/s lines up on the porch waiting its turn.
A network link is the road carrying bits between two devices, and 10 Mb/s means it carries 10 megabits every second. Reserving a fixed slice of that capacity for one conversation from start to finish is circuit switching, like a dedicated phone line. Chopping data into small chunks called packets and letting many senders share the road on demand (called statistical multiplexing) is packet switching, which uses a waiting line (a queue) whenever traffic briefly exceeds the link rate.
Follow the three moments in the trace below. First, A offers 8 Mb/s while B is idle: reserved lanes cap A at 5 Mb/s because B's 5 Mb/s sits empty, whereas the shared link delivers all 8 Mb/s. Next, B starts offering 4 Mb/s alongside A's 8 Mb/s (12 Mb/s total): reserved lanes give A 5 Mb/s and B 4 Mb/s, while the shared link pushes 10 Mb/s out the door and adds the leftover 2 Mb/s to its queue. Finally, when both stop offering, reserved lanes drop to idle and the shared link drains whatever piled up in the queue.
In interviews, remember that packet switching is not automatically chaotic and circuit switching is not automatically faster, it is a trade-off between predictable guarantees and wasted idle capacity. Modern packet networks can still layer priority queues or traffic reservations on top when real-time voice or video needs steadier timing.
@ trace | Compare a reserved lane with a shared link over three moments. | Event | Senders Offer | Reserved Lanes Deliver | Shared Link
A Sends Alone | A 8 Mb/s, B idle | A 5 Mb/s | 8 Mb/s delivered
B Starts Sending | A 8 + B 4 Mb/s | A 5 + B 4 Mb/s | 10 Mb/s leaves; queue grows by 2 Mb/s
Both Stop Sending | 0 Mb/s | Both lanes idle | Queued data drains
### topologies-edge-core | Network Topologies, Edge & Core
Think of a small apartment hallway where three neighbors share one lobby mailbox bank and one street entrance. If a single neighbor's key breaks, only that apartment is stuck; if the lobby door jams, everyone inside is cut off. Downtown highways, by contrast, have multiple intersecting routes so a closed lane lets cars detour around it.
Topology is simply the map of how devices (nodes) and wires (links) connect together. The network edge covers the end devices you actually use (laptops, phones, servers) plus the local access equipment they plug into, like a switch or Wi-Fi router. The network core is the high-capacity middle made of routers connected in redundant paths (a routed mesh) that carry traffic between regions and internet providers.
Look at the table below to compare what breaks in each layout. In an access star, every computer has its own cable to a central switch, so cutting one host cable disconnects only that computer. Lose the shared switch itself, however, and every attached host loses switching at once. In a routed mesh between core sites, cutting one transit link does not sever the network because routers can steer packets onto another available path.
A classic trap is assuming the physical cables on the wall always match the path your packets actually travel. Features like link aggregation (bundling cables), spanning tree (temporarily blocking loops), virtual overlays, and routing policy can all reshape the logical forwarding topology on top of the exact same wiring.
@ table | Failures in representative layouts | Layout | Failure | Likely Effect
Access star | One host cable | That host loses access
Access star | Shared switch | Attached hosts lose switching
Routed mesh | One transit link | Routing may use another path

## Layered Models & Metrics
? Which layer routes IP packets across networks? | Network | Application | Physical | IP is responsible for network-layer addressing and forwarding.
? What does a router normally do to the link-layer envelope? | Removes it and builds the next hop's envelope | Keeps the original Ethernet header forever | Makes it part of the application payload | Link framing is hop-local.
? What limits steady throughput on a path with links of 20 and 5 Mb/s? | The 5 Mb/s link, ignoring other bottlenecks | Their 25 Mb/s sum | Their 12.5 Mb/s average | The slowest required link bounds the path.
### osi-tcp-ip | OSI & TCP/IP Models
Ordering a jacket online involves several independent jobs: you pick the size, the store prints a shipping label, the carrier routes it city to city, and a local van drives down your street. Nobody rewrites the warehouse software just because a neighborhood van swaps gas for electric power.
Layered models split networking into clean stacked jobs so each layer only talks to the ones right above and below it. The OSI model is a textbook blueprint with seven conceptual layers (from Physical up to Application), while the real-world TCP/IP (Internet) model bundles those jobs into four practical layers: Link, Internet, Transport, and Application.
Use the table below to match jobs rather than memorizing rigid boxes. The top three OSI layers (application, presentation, and session) all map to the Internet stack's Application layer, where formats like HTTP live. Transport maps straight across to TCP and UDP for process-to-process delivery. Network maps to the Internet layer for IPv4 and IPv6 routing, and data link plus physical combine into the Link layer for Ethernet frames and wire signals.
Real protocols rarely respect neat textbook lines. For example, TLS (the security wrapper behind HTTPS) sits in a fuzzy spot between transport and application, and newer QUIC merges transport reliability and encryption right on top of UDP, so treat OSI as a shared vocabulary, not a strict blueprint of operating system code.
@ table | Useful mapping of protocol responsibilities | OSI Layers | Internet Stack | Example
Application, presentation, session | Application | HTTP and application data formats
Transport | Transport | TCP or UDP
Network | Internet | IPv4 or IPv6
Data link and physical | Link | Ethernet frames and signaling
### encapsulation | Encapsulation & Decapsulation
Mailing a postcard inside a sealed security sleeve inside a courier box is how your data crosses the internet. Each stop on the trip opens only the outermost box meant for that leg, checks the destination city written on the inner sleeve, and slips it into a fresh outer box for the next truck.
Wrapping a layer's message with a new control header on the way down is encapsulation, and stripping that header back off on the way up is decapsulation. Each layer calls its wrapped bundle something specific: a TCP segment at transport, an IP packet (or datagram) at network, and an Ethernet frame on the local link, where every IP packet also carries a hop countdown called TTL (Time To Live) so lost packets cannot loop forever.
Trace the HTTP request in the example below across one router. When your laptop sends the request, TCP adds port numbers, IP adds the client-to-server addresses, and Ethernet wraps it with your MAC address to the router's MAC address. At the router, the Ethernet frame is stripped off, the TCP segment stays untouched, the destination IP stays unchanged while TTL drops by 1, and a brand-new link frame is built from the router's MAC to the next hop's MAC. When the server receives the final frame, it peels off the Ethernet wrapper, confirms the destination IP matches, and hands the clean bytes to TCP.
In ordinary routing, IP addresses stay intact end to end while link-layer MAC addresses change at every single hop. However, real middleboxes can bend that rule: VPN tunnels slap an extra outer IP header on top, and NAT routers intentionally rewrite addresses and ports as packets pass through.
@ trace | Follow HTTP bytes over a routed Ethernet path | Event | Transport | Network | Link Envelope
Host sends request | TCP ports | Client → server IP | Client MAC → router MAC
Router forwards | Same TCP segment | Destination unchanged, TTL −1 | Router MAC → next-hop MAC
Server receives | TCP delivers bytes | Destination IP matched | Final frame removed
### delay-loss-throughput | Delay, Loss & Throughput
Imagine pushing 12,000 marbles through a wide funnel feeding a narrow straw. Even if your first tube drops marbles in quickly, the narrow straw sets the steady pace for the whole pipeline, and any extra marbles arriving too fast spill over the rim.
Network delay splits into four pieces: processing delay (reading headers), queueing delay (waiting in line behind other traffic), transmission delay (the time to push all of a packet's bits onto the wire), and propagation delay (the physical time signals take to travel the cable). Throughput is the actual rate of delivered data per unit time, capped by the slowest required link (the bottleneck) while packet loss happens when a full queue drops packets or corruption ruins them.
Check the numbers for the 1,500-byte packet in the table below. Converting bytes to bits gives 1,500 × 8 = 12,000 bits. Pushing 12,000 bits onto Link A at 10 Mb/s takes 1.2 ms of transmission delay; pushing those same 12,000 bits onto Link B at 5 Mb/s takes 2.4 ms. Propagation and queue wait add on top separately, and over sustained traffic the steady pipeline rate across both links cannot exceed 5 Mb/s.
Interviews love catching the mix-up between transmission delay and propagation delay. A fiber-optic cable under the ocean can boast a massive link rate (tiny transmission delay) yet still suffer noticeable lag simply because light takes tens of milliseconds to cross thousands of kilometers (high propagation delay).
@ table | Two-link 1500-byte packet example | Quantity | Link A | Link B
Rate | 10 Mb/s | 5 Mb/s
Transmission delay | 1.2 ms | 2.4 ms
Steady path cap | 5 Mb/s across both links | 5 Mb/s across both links

# Data Link & Local Networks
## Framing & Access
? What is a link-layer frame for? | Delimiting a unit sent on one link | Guaranteeing global Internet routing | Executing an application request | Framing gives the receiver a link-local data unit.
? What can one parity bit always detect? | An odd number of changed bits | Every pair of changed bits | All possible corruptions | Odd flips change the calculated parity.
? Why does Wi-Fi rely on collision avoidance? | A station generally cannot reliably detect all collisions while transmitting | Wireless traffic never shares spectrum | Wi-Fi always reserves a separate physical cable | Carrier sensing and backoff reduce contention before transmission.
### framing-error-detection | Framing, Parity, Checksums & CRC
Reading a run-on sentence with no spaces or punctuation is hard, and spotting a typo is even harder if there is no clue what the sentence was supposed to look like. On a wire carrying an endless stream of 1s and 0s, the receiver faces the same two jobs: find where each message starts and stops, and notice if static flipped a bit along the way.
Framing marks the boundaries of a single link-layer unit called a frame so the receiver knows where one ends and the next begins. Error-detection codes tack on a few extra redundant bits computed from the payload: a parity bit tracks whether the count of 1s is even or odd, a checksum sums data words with fixed math, and a CRC (Cyclic Redundancy Check) treats the bits like a polynomial and appends a remainder great at catching bursts of flipped bits.
Trace the even-parity table below using payload 1011, which already has three 1s. Appending a 1 makes 10111 (four 1s, which is even) so the receiver accepts it. If noise flips one bit to give 10011, the count drops to three (odd) and the receiver rejects it. If noise flips two bits to give 10001, the count lands back on two (even), so the single parity bit passes a corrupted frame without noticing.
Do not confuse accidental error checks with security checks. Parity, checksums, and CRCs catch random electrical noise or cosmic glitches on a wire, not a clever attacker, anyone who intentionally alters a frame can simply recompute a matching CRC unless cryptographic authentication protects the data.
@ table | Even-parity example using payload 1011 | Received Pattern | Number of Ones | Check
10111 | 4 | Pass
10011 | 3 | Reject
10001 | 2 | Pass despite two flips
### mac-addressing-media-access | MAC Addresses, CSMA/CD & CSMA/CA
Think of two friends in a dark room trying to tell a story to a third person sitting between them. If both start talking the moment the room goes quiet, their voices collide, and in a bright radio room, a speaker shouting cannot easily hear whether someone else is shouting across the room at the same time.
A MAC address (Media Access Control address) is a hardware-level identifier printed on a network interface so devices on the same local link know who sent or should receive a frame. Media access rules decide who gets to speak on a shared channel: old shared Ethernet used CSMA/CD (listen first, stop and back off if you detect a collision while sending), while Wi-Fi uses CSMA/CA (listen first, pick a random wait counter to avoid colliding, and wait for a receiver acknowledgment).
Follow the four moments in the Wi-Fi trace below. Both stations have frames ready while the channel is idle: Station A rolls a shorter backoff counter of 2, and Station B rolls 4. When A counts down to zero first, A transmits and makes the channel busy while B freezes its counter so it does not talk over A. After A receives its ACK, the channel goes idle again and B resumes counting down. Once B hits zero, B transmits while A waits.
Two subtle details come up often in interviews. First, modern switched full-duplex Ethernet gives each host its own dedicated send and receive lanes, so CSMA/CD collision detection is practically gone on wired LANs. Second, Wi-Fi suffers from the hidden node problem: Station A and Station B can both hear the access point without being able to hear each other, so listening before sending cannot guarantee zero collisions.
@ trace | Wi-Fi stations wait for a free channel | Event | Station A | Station B | Channel
Both have frames | Backoff 2 | Backoff 4 | Idle
A counter reaches zero | Transmitting | Freezes counter | Busy
A receives ACK | Done | Resumes countdown | Idle
B counter reaches zero | Waiting | Transmitting | Busy

## Switching & Resolution
? What source field does an Ethernet switch learn? | Source MAC and ingress port | Destination TCP port | The packet's HTTP host | Learning records where frames originated.
? Does ordinary unknown-unicast flooding cross VLANs? | No, the forwarding domain is the VLAN | Yes, always through every VLAN | It skips every local port | The VLAN bounds the flooding domain.
? What does a host ARP for when the destination is off-subnet? | Its next hop, usually the default gateway | The remote Internet host's MAC | The DNS resolver's port | ARP resolves the link-local next hop.
### mac-learning | Switches & MAC Learning
Imagine a brand-new receptionist sitting at a front desk with a blank notebook. When Alice hands over a note for Bob, the receptionist writes down "Alice is in Room 1" and calls out for Bob on every hallway speaker. The moment Bob yells back from Room 2, the receptionist writes "Bob is in Room 2", and from then on, notes between Alice and Bob go straight to the right door.
An Ethernet switch moves frames between devices on a local network by maintaining a forwarding table (often called a MAC table) that maps each MAC address to the switch port where it lives. It always learns from the frame's source MAC and incoming (ingress) port, then checks the destination MAC to pick the outgoing (egress) port, flooding the frame out every eligible port except where it came in whenever the destination is still unknown.
Walk through the three frames in the trace below starting from an empty table. When A sends to B, the switch learns A → port 1, sees B is unknown, and floods eligible ports so B still gets the message. When B replies to A, the switch learns B → port 2 and already knows A is on port 1, so it forwards straight to port 1 without flooding. When A sends to B again, both ports are known and the switch forwards directly to port 2.
Keep in mind that learned entries are not permanent tattoos. Switches age out idle entries after a timeout, update them if you unplug a laptop and move it to another port, and always isolate learning strictly inside each VLAN, while true broadcast frames still go to every port in that VLAN.
@ trace | A and B exchange frames on ports 1 and 2 | Event | Learned A | Learned B | Decision
A sends to B | port 1 | Unknown | Flood eligible ports
B replies to A | port 1 | port 2 | Forward to port 1
A sends again | port 1 | port 2 | Forward to port 2
### vlans | VLANs & Broadcast Domains
Think of one big office floor divided by invisible soundproof walls: the accounting team sits on one side and the engineering lab on the other, even though everyone plugs into the same hallway switch. When someone in accounting announces a meeting over their intercom, nobody in the lab hears a peep, and if accounting really needs to send a memo to the lab, it has to go through the building receptionist.
A VLAN (Virtual Local Area Network) uses software configuration to split a physical switch into separate Layer 2 broadcast domains so broadcasts stay contained inside their own group. Regular device plugs are access ports carrying untagged frames for a single VLAN, while a shared switch-to-switch cable is a trunk port that stamps frames with an 802.1Q tag (a tiny 4-byte VLAN ID label) so both switches know which virtual network each frame belongs to.
Trace the VLAN 10 broadcast heading across two switches below. An office PC sends an untagged frame into an access port configured for VLAN 10, so the switch assigns it to VLAN 10 and keeps lab VLAN 20 completely out of it. When the frame crosses the trunk link to the second switch, the switch inserts Tag 10 on the wire. The peer switch reads Tag 10 at ingress and delivers copies only to its own VLAN 10 ports, lab VLAN 20 receives zero copies at every single step.
VLANs cleanly separate local broadcast traffic, not just security policies, yet people often forget that trunk settings must match identically on both ends of the link. And because devices in different VLANs live in separate Layer 2 islands, moving traffic between them always requires a Layer 3 decision from a router, Layer 3 switch, or firewall.
@ trace | VLAN 10 broadcast reaches a second switch | Event | Access Port | Trunk | Lab VLAN 20
Office frame received | Untagged → VLAN 10 | Queued | No copy
Switch sends over trunk | Classified VLAN 10 | Tag 10 | No copy
Peer switch forwards | Sends on VLAN 10 ports | Tag read at ingress | No copy
### arp | ARP Address Resolution
You know your friend's street mailing address is 192.0.2.1, and you need to hand a sealed envelope directly to their house on your block, except you do not know which painted mailbox belongs to them. You step onto the porch and call out to the whole street, "Who has 192.0.2.1?" one neighbor waves back with their mailbox label, and you jot it on a sticky note so you do not have to shout next time.
ARP (Address Resolution Protocol) is the local lookup mechanism that translates a known IPv4 next-hop address into the hardware MAC address needed to put an Ethernet frame on the wire. A host checks its ARP cache first; on a miss, it broadcasts a request across the local link and saves the unicast reply for future packets.
Follow the three steps in the trace below as host 192.0.2.12 prepares to reach gateway 192.0.2.1. With an empty ARP cache, the IP packet waits while the host broadcasts an Ethernet frame asking "Who has 192.0.2.1?" The gateway replies directly to the host's MAC address with its own MAC, updating the cache entry .1 → gateway MAC. Now the host wraps the original queued IP packet inside an Ethernet frame addressed to the gateway MAC and sends it on its way.
The biggest interview gotcha with ARP is asking what MAC address a host looks up when visiting a website across the globe. Because ARP works strictly on the local link and never crosses routers, the host never ARPs for the remote server's MAC, it ARPs for its default gateway (the local router), and IPv6 replaces ARP altogether with Neighbor Discovery.
@ trace | Resolve IPv4 gateway 192.0.2.1 | Event | ARP Cache | Ethernet Destination | Payload
Packet awaits next hop | Empty | Broadcast | Who has 192.0.2.1?
Gateway replies | .1 → gateway MAC | Host MAC | ARP reply
Host sends queued packet | .1 → gateway MAC | Gateway MAC | Original IP packet

# Network Layer (IP & Routing)
## IP Addressing
? What rule chooses between two matching prefixes? | Longest matching prefix | Largest host number | First configured prefix without exception | A longer prefix describes a more specific range.
? Which prefix is the smallest usual IPv4 LAN subnet for 30 hosts? | /27 | /28 | /29 | /27 has 32 total addresses and conventionally 30 host addresses.
? What often distinguishes two flows sharing one public NAT address? | Translated transport ports | Their common Ethernet preamble | The length of each DNS name | Port mappings let NAT recover the internal destination.
### ipv4-cidr | IPv4 & CIDR
Think of mail sorting rules at a post office: one general rule says "All mail for 192.0.2.* goes to the North depot," while a more specific rule says "Mail for the upper half of that street goes to the Express counter." If a letter arrives addressed to an apartment in the upper half, the clerk always obeys the narrower, more specific rule rather than the broad neighborhood rule.
An IPv4 address is a 32-bit number that uniquely identifies an interface on a network. CIDR (Classless Inter-Domain Routing) writes a network range as a starting prefix followed by a slash and how many leading bits belong to the network, like /24 meaning the first 24 bits stay fixed. When more than one entry in a router's routing table matches a packet's destination, the router picks the longest matching prefix (the entry with the largest slash number, and therefore the smallest, most specific range).
Check destination 192.0.2.140 against the three entries in the table below. The broad 192.0.2.0/24 block covers .0 through .255, so it matches. The upper half 192.0.2.128/25 covers .128 through .255, so it also matches, and because /25 is longer than /24, it wins as the chosen route. The lower half 192.0.2.0/25 covers only .0 through .127, so .140 is excluded immediately.
Remember that the order you type routes into a router does not decide who wins, specificity always beats configuration order. Also, picking a matching prefix only tells the router where to send the packet next; the router still needs a link-layer next hop (via ARP or Neighbor Discovery) to hand the frame off on the wire.
@ table | Match destination 192.0.2.140 | Prefix | Matches? | Selection
192.0.2.0/24 | Yes | Less specific
192.0.2.128/25 | Yes | Chosen
192.0.2.0/25 | No | Excluded
### subnetting-vlsm | Subnetting & VLSM
Imagine slicing a single 256-seat banquet hall into three private rooms: one big room for 60 guests, a medium room for 28, and a small room for 12. If you blindly gave every team an equal 64-seat room you would waste most of the chairs, and if you squeezed the small room in first at an awkward spot you would shatter the remaining space so the big room no longer fits neatly.
Subnetting cuts one parent IP address block into smaller networks, and VLSM (Variable-Length Subnet Masking) lets those subnets have different sizes inside the same parent block instead of forcing every room to be identical. Because binary masks only slice on powers of two, and traditional LAN subnets reserve the very first address as the network ID and the very last as the broadcast address, a subnet of size N holds N − 2 usable hosts.
Allocate the largest need first in the table below starting from 192.0.2.0/24. The 60-host team needs a /26 (64 total addresses, .0–.63), giving conventional hosts .1–.62. Next at .64, the 28-host team gets a /27 (32 addresses, .64–.95), giving hosts .65–.94. Finally at .96, the 12-host team gets a /28 (16 addresses, .96–.111), giving hosts .97–.110, leaving the rest of the /24 cleanly aligned and unfragmented.
Always watch for alignment boundaries and edge-case prefix lengths in exams. A /26 can only start at a multiple of 64 (.0, .64, .128, .192), never in the middle, and modern point-to-point router links often use /31 with no wasted network or broadcast address, while /32 names a single host route.
@ table | One VLSM layout from 192.0.2.0/24 | Need | Prefix | Conventional Host Range
60 | 192.0.2.0/26 | .1–.62
28 | 192.0.2.64/27 | .65–.94
12 | 192.0.2.96/28 | .97–.110
### ipv6-nat | IPv6 & Address Translation
Picture an entire apartment building sharing just one street mailbox number with the post office. When Alice and Bob both mail letters from Apartment 2 and Apartment 3, the front desk stamps a different tiny tracking sticker (51001 for Alice, 51002 for Bob) on the return address so that when replies show up at the single street mailbox, the desk knows whose door gets each letter.
IPv4 ran low on globally unique 32-bit addresses, so home and office routers rely on NAT (Network Address Translation) to swap private internal IPs for one shared public IP, usually paired with PAT (Port Address Translation), which assigns a unique temporary public port number to every outgoing connection. IPv6 solves that shortage at the root with massive 128-bit addresses so every device can hold a globally reachable address without needing address sharing.
Watch both internal laptops share 198.51.100.4 in the trace below. Laptop A connects from 10.0.0.2:40000 and the NAT router maps it to public 198.51.100.4:51001. Laptop B also happened to pick internal port 40000, so the router gives B a different public port, 198.51.100.4:51002, keeping both flows unambiguous. When the web server replies to port 51001, the router checks its mapping table and forwards the packet cleanly back to 10.0.0.2:40000.
A common misconception is thinking NAT is a firewall that guarantees security on its own, or that IPv6 makes your devices magically exposed. NAT simply breaks direct unsolicited inbound connections as a side effect of address translation; real security policy on both IPv4 and IPv6 always comes from explicit firewall rules.
@ trace | Two internal flows use one public IP | Event | Internal Source | Public Mapping | Return Target
A connects | 10.0.0.2:40000 | 198.51.100.4:51001 | A:40000
B connects | 10.0.0.3:40000 | 198.51.100.4:51002 | B:40000
Reply to 51001 | — | Existing mapping | 10.0.0.2:40000

## Routing
? What does a link-state router compute from its topology view? | Shortest paths according to link metrics | TCP receive windows | Ethernet parity bits | It runs a shortest-path procedure such as Dijkstra.
? What is exchanged in basic distance-vector routing? | Estimates of destination costs | Flooded link-state advertisements for every edge | Only local interface MAC addresses | Neighbors advertise what they believe destinations cost.
? Why might BGP choose a longer AS path? | Local routing policy can have higher priority | It is required to maximize path length | Routers know every inter-AS link cost | BGP route decisions are policy-driven.
### link-state-routing | Link-State Routing & Dijkstra
Imagine every intersection in a city texting its direct neighbors' travel times to everyone else in town. Once every driver has the exact same street map on their dashboard, each driver independently runs a GPS calculation from their own corner to find the fastest route anywhere, no guessing required.
Link-state routing (like OSPF) floods small neighbor reports called LSAs (Link-State Advertisements) so every router builds an identical map of the network graph. Each router then runs Dijkstra's shortest-path algorithm locally from itself: it locks in the closest unvisited node (settling it), checks whether going through that node beats the currently known cost to neighbors (relaxation), and writes only the winning next hop into its forwarding table.
Trace router A finding its best route to C when A–B costs 1, A–C costs 5, and B–C costs 2. Reading A's direct links settles A itself and records tentative costs B = 1 and C = 5 (via direct). Next, B is the cheapest unsettled node, so A settles B and relaxes B's link to C: going A → B → C costs 1 + 2 = 3, which beats 5 and updates C to 3 via B. Finally, A settles C with total cost 3 installed, and sets B as the next hop for traffic heading to C.
Keep two classic caveats in mind: Dijkstra requires nonnegative link costs to stay accurate, and routers do not re-run Dijkstra on every single packet. They run it only when the map changes, install the finished answers into a fast forwarding table, and wait for every router to finish updating (convergence) before paths stay completely loop-free.
@ trace | Compute A's route to C | Event | Settled | Cost B | Cost C
Read A's links | A | 1 | 5 via direct
Relax B's link to C | A, B | 1 | 3 via B
Settle C | A, B, C | 1 | 3 installed
### distance-vector | Distance Vector & Bellman–Ford
Instead of mailing out a full city map, picture neighbors leaning over their fences telling each other only their best travel times: "Hey, I can get to downtown in 2 minutes." If your walk to that neighbor takes 1 minute, you now know you can reach downtown in 3 minutes through them, without ever seeing the rest of the road network beyond their fence.
Distance-vector routing (like classic RIP) works through "routing by rumor." Each router shares its table of estimated destination costs only with direct neighbors and applies the Bellman–Ford update rule: take the local link cost to a neighbor plus that neighbor's advertised cost, and keep whichever path is cheapest.
Follow router A reaching destination C when the direct A–C link costs 6 and the A–B link costs 1. Initially, A knows no path via B, so it chooses the direct route to C at cost 6. Then neighbor B advertises that it can reach C at cost 2, so A computes 1 + 2 = 3 and switches its choice to B at cost 3. Later, if B withdraws that route (say, B's link fails), A removes the estimate via B and falls back to its direct link to C at cost 6.
Because routers trust neighbors' second-hand summaries, bad news travels slowly and temporary disagreements can create routing loops, including the infamous count-to-infinity spiral where two routers bounce rising costs back and forth forever. Protocols fight this with safeguards like split horizon (never advertise a route back where you learned it) and route poisoning (explicitly mark a dead route unreachable).
@ trace | Destination C as seen by router A | Event | Direct Cost | Estimate Via B | A Chooses
Initial local route | 6 | Unknown | C at 6
B advertises 2 | 6 | 3 | B at 3
B withdraws | 6 | Unavailable | C at 6
### bgp | BGP & Autonomous Systems
Think of major airlines deciding how to route cargo between countries. A carrier might ignore a slightly shorter layover through a pricey competitor and instead fly one extra stop through its own paying partner airline because business agreements matter more than shaving off a few miles.
The internet is a patchwork of giant independent networks called Autonomous Systems (ASes), such as ISPs, cloud providers, and universities. BGP (Border Gateway Protocol) is the policy-driven routing protocol that connects those ASes together: rather than chasing pure shortest hop count, it advertises reachable IP prefixes alongside attributes like AS_PATH (the list of networks crossed, used for loop detection and tie-breaking) and local preference (an operator's internal score reflecting business relationships).
Compare the two eligible paths to the same prefix in the table below. The customer route crosses 3 ASes (AS_PATH length 3), while the provider route is shorter at length 2. Yet the network configures local preference 200 on the customer route versus 100 on the provider route, so BGP chooses the longer customer route because policy gives higher local preference priority before ever comparing path lengths.
Interviewers love asking why BGP is not just a giant Dijkstra or shortest-hop engine across the globe. Because BGP ranks routes by business policy first, and an AS_PATH completely hides how many routers or miles of fiber sit inside each AS, a shorter AS_PATH does not even guarantee lower latency or higher bandwidth.
@ table | Two eligible paths for the same prefix | Path | AS_PATH Length | Local Preference
Customer route | 3 | 200, preferred in this policy
Provider route | 2 | 100

# Transport Layer
## UDP & TCP Basics
? What do transport ports help identify? | Application endpoints on a host | Physical ports on each router | IP prefix sizes | Ports let the host direct payloads to the right socket.
? Does a UDP send guarantee the datagram arrives? | No, reliability is up to the application if needed | Yes, via a built-in acknowledgment | Yes, if the port is under 1024 | UDP has no built-in retransmission.
? With initial TCP sequence 100 and a SYN, what acknowledgment covers the SYN? | 101 | 100 | 102 | SYN consumes one sequence number.
### ports-demultiplexing | Ports & Socket Demultiplexing
Picture a hotel reception desk handling phone calls arriving on the same main street number. The operator knows which room to transfer each caller to by checking the extension number, and even if two guests from the same office building dial extension 443 at the exact same moment, the caller ID shows their different outgoing lines so both conversations stay cleanly separated.
A transport port is a 16-bit number that names an application endpoint inside a host, and a socket is the software mailbox bound to it. When packets arrive, the operating system performs demultiplexing (sorting incoming payloads to the exact right socket) using the full connection identity: transport protocol plus the 4-tuple of source IP, source port, destination IP, and destination port.
Look at the two HTTPS flows in the table below hitting the same server at 198.51.100.8:443. Both come from the exact same client IP (192.0.2.4), yet the first uses client source port 50010 and the second uses 50011. That single difference in source port gives each flow its own unique 4-tuple, so the server hands the first stream to Established Socket A and the second stream to Established Socket B without mixing a single byte.
A frequent interview misconception is thinking a web server can only hold one connection per port 443. In reality, TCP demultiplexes on the whole 4-tuple, allowing thousands of concurrent connections on port 443, and because the IP protocol field separates TCP from UDP, a TCP listener and a UDP socket can even share the exact same port number on the same machine.
@ table | Two flows reaching the same HTTPS listener | Source | Destination | Socket
192.0.2.4:50010 | 198.51.100.8:443 | Established A
192.0.2.4:50011 | 198.51.100.8:443 | Established B
### udp | UDP Header & Use Cases
Imagine a live soccer broadcaster texting fans the ball's position every tenth of a second. If a text saying "ball at midfield" gets delayed in traffic and arrives after "goal!", nobody wants the app to freeze the scoreboard waiting for that stale update, fresh information matters far more than politely redelivering old news.
UDP (User Datagram Protocol) is a minimal, connectionless transport protocol that sends self-contained messages called datagrams with no handshake, no delivery guarantee, and no automatic ordering. Its entire header is just 8 bytes split into four tiny fields: source port, destination port, length, and checksum, leaving reliability or retries completely up to the application if it wants them.
Check the 12-byte game payload in the table below. The source port (50000) tells the server where replies go, and the destination port (9000) points to the receiving game service. The length field reports 20 bytes, that is the 8-byte UDP header plus the 12-byte payload. Finally, the checksum holds a computed value the receiver uses to detect accidental corruption along the path.
"Lightweight" does not mean "polite to the network" or immune to size limits. UDP has no built-in congestion control, so apps (like QUIC or video codecs) must pace themselves responsibly, and sending a datagram larger than the path's MTU (Maximum Transmission Unit, the largest packet a link can carry in one piece) risks IP fragmentation or outright packet drops.
@ table | UDP header fields in a 12-byte payload example | Field | Value | Purpose
Source port | 50000 | Reply endpoint
Destination port | 9000 | Receiving endpoint
Length | 20 bytes | Header plus payload
Checksum | Computed value | Detects corruption according to rules
### tcp-handshake | TCP Handshake, Reliability & Teardown
Starting a reliable phone call takes a quick "Hello, can you hear me?" / "Yes, I hear you, can you hear me?" / "Loud and clear!" before anyone starts dictating important numbers. Once both sides confirm their starting page numbers, every missing line gets noticed and re-read in exact order until both politely say goodbye.
TCP (Transmission Control Protocol) turns unreliable IP packets into an ordered, reliable stream of bytes between two endpoints. Before sending data, both sides run a three-way handshake (SYN, SYN-ACK, ACK) to agree on starting sequence numbers. During the transfer, TCP tracks progress with a cumulative ACK (an acknowledgment naming the next byte expected in order, confirming every byte before it), and closing each direction uses a FIN followed by a brief cooldown called TIME-WAIT so delayed old packets expire safely.
Walk through the three handshake rows below with client initial sequence 100 and server 700. The client enters SYN-SENT and sends SYN seq=100. Because the SYN flag consumes one sequence number, the server replies SYN seq=700, ACK=101 and moves to SYN-RECEIVED. The client acknowledges the server's SYN with ACK=701 and immediately enters ESTABLISHED; once the server receives ACK=701, it enters ESTABLISHED too and data can flow.
One classic pitfall is treating TCP like a mailbox of separate messages. TCP knows zero message boundaries, it is a pure river of bytes, so two send() calls might arrive glued together in one read(), meaning your application must add its own framing (like a length prefix or newline delimiter). Also remember that closing is half-duplex: one side sending FIN can still receive data until the other side sends its own FIN.
! Graceful Close in Both Directions | If the client sends FIN at sequence 501, the server can acknowledge 502 and continue sending. When it later sends its own FIN at 902, the client acknowledges 903. In the usual active-close path the client then enters TIME-WAIT, where it can answer a retransmitted final FIN and allows old segments to expire.
! A Missing Range of Bytes | If the receiver has bytes through 1499 and next receives bytes beginning at 1600, its cumulative ACK still identifies 1500 as the next byte needed. Once bytes 1500 through 1599 arrive, it can advance the ACK across any contiguous data already buffered.
@ trace | Handshake with initial sequence numbers 100 and 700 | Event | Client | Server | Segment
Client opens | SYN-SENT | LISTEN | SYN seq=100
Server replies | SYN-SENT | SYN-RECEIVED | SYN seq=700, ACK=101
Client acknowledges | ESTABLISHED | ESTABLISHED on receipt | ACK=701

## Flow & Congestion Control
? What does the advertised receive window protect? | Receiver buffer capacity | Router table capacity | DNS cache lifetime | It limits data sent beyond the receiver's available space.
? What does the congestion window estimate? | How much traffic the network path can accept in flight | Exactly how many bytes fit in receiver RAM | The number of applications using the port | It is the sender's congestion-control limit.
? Why can an acknowledgment open room for more sending? | It advances the acknowledged portion of the send window | It creates extra physical links | It changes the server's assigned IP | Acknowledged bytes no longer occupy flight allowance.
### sliding-window | Sliding Window & Flow Control
Think of a fast baker handing hot trays to a slow cashier whose counter only holds three trays at a time. The baker can stack two trays down right away and still have room for one more, and the instant the cashier hands the first tray to a customer and calls out "Still room for three!", the baker's allowance slides forward to match.
Flow control protects a slower receiver from being flooded by a faster sender. TCP enforces it with a sliding window: on every ACK, the receiver advertises its remaining free buffer space as the receive window (rwnd), and the sender ensures its unacknowledged data (called bytes in flight) never exceeds that limit.
Trace the three rows below where the receiver's window holds steady at 3,000 bytes. Sending an initial 2,000 bytes leaves 1,000 bytes of room. When an ACK arrives covering the first 1,000 bytes, bytes in flight drop to 1,000 and open room jumps back up to 2,000 bytes. Sending two more 1,000-byte chunks fills the full 3,000 bytes in flight, leaving 0 room until the next ACK frees space again.
Do not mistake flow control for congestion control. The receive window (rwnd) only protects the receiver's memory buffer (it has no idea whether routers in the middle of the internet are choking) so the sender always obeys the smaller of rwnd and its own congestion window (cwnd), and if rwnd hits zero it pauses and periodically probes for reopened space.
@ trace | Window size remains 3,000 bytes | Event | Outstanding | Receiver Window | Room
Send initial 2,000 | 2,000 | 3,000 | 1,000
ACK first 1,000 | 1,000 | 3,000 | 2,000
Send two 1,000-byte chunks | 3,000 | 3,000 | 0
### tcp-congestion-control | Slow Start, AIMD & Fast Retransmit
Driving onto an unfamiliar highway in heavy fog, you do not floor the gas pedal blind. You speed up confidently while the road looks wide open, ease into gentle increments once you reach your cautious cruising mark, and tap the brakes immediately the moment brake lights flash ahead, without waiting to crash completely.
Congestion control lets a TCP sender guess how much data the network path can carry in flight without overflowing router queues. The sender tracks a congestion window (cwnd) plus a handoff point called ssthresh (slow-start threshold): during slow start cwnd roughly doubles every round trip, above ssthresh it switches to gentle linear growth, and when loss occurs it cuts back sharply, a pattern called AIMD (Additive Increase, Multiplicative Decrease). If three duplicate ACKs arrive for the same missing byte, fast retransmit resends that missing segment immediately instead of waiting for a slow timeout.
Follow the classic segment trace below. The sender starts cautiously with cwnd = 2 segments to probe the path. When those ACKs return cleanly, slow start expands cwnd to 4, and the next clean round doubles it to 8 segments in flight. As soon as repeated duplicate ACKs signal a dropped segment, the sender infers congestion, sharply reduces cwnd, and immediately retransmits the missing segment to recover.
Remember in interviews that modern TCP stacks (like CUBIC and BBR) tweak these classic Reno rules heavily, so treat doubling and halving as the clean intuition model, and always recall that a hard timeout typically signals worse congestion than duplicate ACKs, dropping classic cwnd all the way back to a small restart size.
! What AIMD Changes | After slow start, a classic congestion-avoidance model increases the congestion window by roughly one maximum-sized segment per round trip. A congestion event can reduce an eight-segment window to about four before growth resumes. A timeout and duplicate acknowledgments need not produce the same recovery path.
@ trace | Illustrative classic congestion-control behavior in segments | Event | cwnd | Sending Behavior
Initial example | 2 | Probe with small flight
ACKs arrive | 4 | Slow start expands
Next clean round | 8 | More data in flight
Loss inferred from duplicate ACKs | Reduced | Retransmit missing segment

# Application Layer & Security
## Web & Naming
? Who usually follows DNS referrals for a stub resolver? | Its recursive resolver | The Ethernet switch | The HTTP origin | The recursive resolver performs the lookup work.
? Which protocol multiplexes HTTP streams over QUIC? | HTTP/3 | HTTP/1.0 | HTTP/1.1 | HTTP/3 is mapped to QUIC.
? Why can loss stall independent HTTP/2 streams on one connection? | TCP delivers the connection's bytes in order | HTTP/2 disables multiplexing when TLS is enabled | Browsers close the socket on every single packet drop | A gap in the TCP stream delays bytes for other streams until retransmitted.
### dns-resolution | Recursive & Iterative DNS
Looking up a friend's phone number when you only know their name is like asking an assistant to do the legwork: the assistant checks their own desk sticky notes first, and if it is missing they call the city directory, get pointed to the right neighborhood office, call there to find the building's front desk, and finally hand you back the exact number.
DNS (Domain Name System) is the internet's hierarchical phonebook that turns human names like www.example.test into IP addresses. Your device's lightweight stub resolver sends one recursive query ("go find the final answer for me") to a recursive resolver, which then walks down the hierarchy with iterative queries, asking the root server, then the TLD (Top-Level Domain) server like .test, and finally the authoritative server that owns the record, caching each answer for its TTL (Time To Live, the seconds it stays fresh).
Trace the cold lookup (empty cache) in the table below. First, the stub resolver asks its recursive resolver and hits a cache miss. The resolver asks a root server, which replies with a referral pointing to the TLD server. Next, the resolver asks the TLD server and gets a referral to the authoritative server for the domain. Finally, the resolver asks that authoritative server, receives the IP address record, caches it, and hands it back to the browser.
A subtle detail to watch is that DNS only gives you the address, it never opens the web connection for you, and real-world lookups often chase extra CNAME aliases, negative "does not exist" caches, or DNSSEC signatures along the way. Also remember that a long TTL speeds up repeat visits by hitting cache more often, at the cost of slower updates whenever a server IP changes.
@ trace | An illustrative cold DNS lookup | Event | Query Target | Response
Stub asks resolver | Recursive resolver | Cache miss
Resolver starts hierarchy | Root | TLD referral
Resolver follows referral | TLD server | Authoritative referral
Resolver requests record | Authoritative server | Address record
### http-versions | HTTP/1.1, HTTP/2 & HTTP/3
Loading a modern web page means fetching HTML, CSS, and images at the same time. HTTP/1.1 is like sending separate couriers or waiting for each box one by one on a single conveyor belt. HTTP/2 interleaves labeled parcels onto one belt, great until one missing parcel halts the whole belt behind it. HTTP/3 gives every parcel its own independent track so one delay never freezes the rest.
HTTP defines how browsers and servers exchange requests and responses. HTTP/1.1 relies on plain-text messages that finish sequentially per connection; HTTP/2 upgrades to multiplexed binary streams sharing one TCP connection; and HTTP/3 moves those streams onto QUIC (over UDP) to eliminate transport-level head-of-line blocking, the stall where one lost packet freezes unrelated streams waiting behind it in the same ordered line.
Compare the three rows in the table below. On HTTP/1.1, a single connection handles ordered responses one at a time, forcing browsers to open extra parallel connections for concurrency. On HTTP/2, binary streams interleave cleanly over one TCP socket, yet a single dropped TCP packet still holds up every later byte across every stream until it is retransmitted. On HTTP/3, QUIC manages separate per-stream ordering, so losing a packet in stream A leaves stream B free to deliver data that already arrived.
Remember that HTTP/3 does not make every stream magically immune to bad networks: connection-wide congestion control still slows all streams together on a congested link, and UDP-based QUIC can still be blocked or throttled by picky corporate firewalls, which is why browsers automatically fall back to HTTP/2 or HTTP/1.1 when needed.
@ table | Concurrent requests on one connection | Version | Multiplexing | Loss Implication
HTTP/1.1 | Ordered message responses or additional connections | Limited concurrency per connection
HTTP/2 | Binary streams over TCP | A TCP gap can hold later bytes
HTTP/3 | Streams over QUIC | Loss can hold one stream without its sequence gap blocking other streams

## Security & Edge
? What does HTTPS authenticate by default when correctly verified? | The server identity for the requested name | Every file stored by the server | All other users of the application | The client checks the certificate and handshake proof.
? Which load-balancer layer can route by an HTTP path? | Layer 7 | Layer 2 only | Layer 4 without parsing HTTP | Path routing requires application-layer information.
? Why can a CDN reduce repeated origin reads? | An eligible cached edge copy can serve the response | Every request must bypass the edge | DNS rewrites the content body | Cache hits serve content near the client.
### tls-https | TLS 1.3 & HTTPS
Before handing your credit card to a clerk online, you want two things locked down: proof you are really talking to the true store (not an imposter across the street), and a private code nobody listening on the wire can read. Both sides mix fresh secret numbers in public so they end up with the exact same lock key without ever shouting the key out loud.
HTTPS wraps HTTP inside TLS 1.3 (Transport Layer Security), which authenticates the server and encrypts data in transit. During the handshake, the browser announces the domain name via SNI (Server Name Indication) so the server picks the right ID card, both mix temporary secrets using ECDHE (ephemeral key exchange) to derive shared session keys, the server proves who it is with a signed X.509 certificate chain, and both seal the setup with Finished messages confirming nobody tampered with the negotiation.
Walk through the four rows of the TLS 1.3 handshake below. In ClientHello, the browser offers its supported ciphers, key share, and server name, and the server picks matching parameters. In the server handshake flight, handshake encryption turns on while the server sends its X.509 certificate and proof it owns the matching private key so the browser can verify identity. In the Finished exchange, both sides confirm the exact transcript matches and switch to full application keys. Only then does the browser send the protected HTTP request.
Be crystal clear on what TLS guarantees, and what it does not. Correctly verified HTTPS proves you reached the real server for that domain and protects bytes on the wire from snooping or tampering, yet it says nothing about whether a website is honest, bug-free, or checking your login permissions properly on the backend.
@ trace | Typical full authenticated handshake | Event | Browser | Server | Data State
ClientHello | Offers supported parameters | Selects parameters | Negotiating
Server handshake flight | Verifies identity and handshake | Sends certificate and proof | Handshake protection
Finished exchange | Confirms transcript | Confirms transcript | Application keys ready
HTTP request | Sends protected HTTP | Reads authenticated transport data | Protected in transit
### firewalls-load-balancers-cdn | Firewalls, Load Balancers & CDNs
Imagine a busy chain store handling requests for a company logo. A security guard at the front gate checks badges, a greeter directs visitors to open checkout counters, and a neighborhood kiosk near your house keeps popular flyers ready in a drawer so most shoppers never have to drive all the way to the downtown warehouse.
Three edge components share that job online: a stateful firewall tracks active connections and enforces allow/deny security rules; a load balancer spreads incoming requests across healthy backend servers (either at Layer 4 using IPs and ports, or Layer 7 reading HTTP hosts and URL paths); and a CDN (Content Delivery Network) caches popular copies at nearby edge servers to serve users fast while sparing the origin server.
Trace /images/logo.png in the table below. On the first request, the edge cache has a miss, so it fetches the image from the load-balanced origin backend, stores an eligible copy, and returns it to the user. On the second request, the edge scores a cache hit and answers immediately, the origin sits completely untouched. Once the cache entry expires and goes stale, the edge can perform a conditional refresh if supported, updating the stored copy only when needed.
One dangerous production mistake is caching the wrong thing at a shared edge. If a response contains personal user data (or omits the right cache key rules) two different users can accidentally receive each other's responses, so always treat freshness headers and cache isolation with care.
! Where Each Decision Happens | For a request to /images/logo.png, a stateful firewall can allow an incoming TCP connection on port 443 and track the connection state. An L4 balancer can choose a backend using addresses and ports. An L7 reverse proxy can choose the image service using the HTTP path after it has access to the request. A CDN edge can serve a cached copy before a request reaches the origin.
@ trace | First and second request for a cacheable logo | Event | Edge Cache | Origin | Result
First request | Miss | Backend serves image | Edge stores eligible response
Second request | Hit | Unused | Edge returns image
After expiry | Stale | Conditional refresh if supported | Edge updates response
`)
