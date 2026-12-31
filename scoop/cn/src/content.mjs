import { readCourse } from '../../packages/core/src/course-data.mjs'

export const cnGroups = readCourse(`
# Network Foundations
## Core Concepts
? Which design reserves capacity for a session? | Circuit switching | Connectionless packet forwarding | Best-effort statistical multiplexing | A circuit dedicates capacity for its lifetime.
? Where do end hosts normally enter the network? | The edge | The transit core | The application queue | Access networks connect end systems to the rest of the network.
? Why can packet delay vary on a shared link? | Queues grow and drain with competing traffic | Propagation speed doubles each time | Every packet reserves a fixed channel | Statistical sharing produces changing queue lengths.
### circuit-packet-switching | Circuit Switching vs Packet Switching
Two students, Asha (A) and Rohan (B), share a 10 megabit per second (10 Mb/s) hostel Wi-Fi uplink to upload project videos. Asha needs 8 Mb/s. Rohan is quiet at first, then starts uploading at 4 Mb/s. How should the router divide that 10 Mb/s link so neither wastes empty space nor crashes under overload?
A link carries a rate measured in bits per second, while a queue (or buffer) holds a quantity of data measured in bits or bytes. Circuit switching reserves a fixed slice per user, here 5 Mb/s each, even when one user is silent. Packet switching chops videos into small chunks called packets and lets either student use any free space. When combined arrivals exceed 10 Mb/s, extra packets wait in a 4 Mb router buffer; once that buffer is full, newly arriving packets drop. Before switching tabs below, predict what happens during the third busy second.
Start at Sec 1 with Asha alone offering 8 Mb/s. The reserved lane caps her at 5 Mb/s (leaving 3 Mb waiting), while the shared link sends all 8 Mb/s with zero queue. In Sec 2, Rohan adds 4 Mb/s for a combined 12 Mb/s offer: reserved sends 5 + 4 = 9 Mb, while shared sends 10 Mb and queues 2 Mb. In Sec 3, another 12 Mb/s arrives, so 10 Mb leaves and the queue fills to 4 of 4 Mb. In Sec 4, the buffer is already full, so 10 Mb leaves and 2 Mb drops. In Sec 5, both pause (0 Mb/s offered) and the shared link drains all 4 Mb in 0.4 seconds at 10 Mb/s.
Do not confuse link rate with buffer size. Adding a huge buffer reduces drops during short bursts, yet it also forces every video packet to sit in a longer line, raising delay.
! Try Changing One Detail | Suppose the hostel uplink doubles to 20 Mb/s while Asha (8 Mb/s) and Rohan (4 Mb/s) upload together. Their combined 12 Mb/s stays under 20 Mb/s, so the queue remains at 0 Mb and zero packets drop.
@ trace | Hostel Wi-Fi (10 Mb/s, 4 Mb buffer) across five seconds | Event | Offer (A + B) | Reserved (5/5) | Shared Sent | Queue / Drop
Sec 1: A alone | 8 + 0 = 8 Mb/s | A 5 Mb (3 waits) | 8 Mb | Q 0 Mb, drop 0
Sec 2: Both start | 8 + 4 = 12 Mb/s | A 5 + B 4 = 9 Mb | 10 Mb | Q 2 Mb, drop 0
Sec 3: Buffer fills | 8 + 4 = 12 Mb/s | A 5 + B 4 = 9 Mb | 10 Mb | Q 4 Mb (full), drop 0
Sec 4: Overload continues | 8 + 4 = 12 Mb/s | A 5 + B 4 = 9 Mb | 10 Mb | Q 4 Mb, drop 2 Mb
Sec 5: Both stop | 0 + 0 = 0 Mb/s | Both lanes idle | 4 Mb drained | Q 0 Mb in 0.4 s
### topologies-edge-core | Network Topologies, Edge & Core
Inside a hostel wing, three laptops plug into one hallway switch, while campus routers between buildings link together in a triangle. If a student unplugs one cable, only that laptop goes offline. If the shared hallway switch loses power, the whole room goes dark at once. Why do backbone links need extra cables that hostel desks do not?
A topology is the map of devices (nodes) and connections (links). The network edge holds end devices like laptops, phones, and servers plus the access switch or Wi-Fi router they plug into. The network core connects routers in redundant paths, called a mesh, to carry traffic between wings, cities, and internet providers. In the diagram below, predict which failure hits one PC, which hits all three, and which path takes over in the core.
Toggle between Cut One Link and Switch Fails. In the access star, cutting PC 1's cable disconnects only PC 1 while PC 2 and PC 3 keep talking through the switch. When the shared switch fails, all three PCs lose access together because every path passes through that single hub. In the routed mesh between R1, R2, and R3, cutting the direct R1 to R2 link does not break connectivity because R1 detours traffic around the triangle through R3.
A wall wiring chart does not always match the path packets take. Features such as link aggregation (bundling cables), spanning tree (temporarily blocking loops), virtual overlays, and routing policy can reshape the logical path running on top of those same cables.
! Try Changing One Detail | Remove R3 from the core diagram so R1 and R2 share only one direct cable. Now cutting that single link breaks the core too, because redundancy disappears.
@ table | Failures in representative layouts | Layout | Failure | Likely Effect
Access star | One host cable | That host loses access
Access star | Shared switch | Attached hosts lose switching
Routed mesh | One transit link | Routing detours through another router

## Layered Models & Metrics
? Which layer routes IP packets across networks? | Network | Application | Physical | IP is responsible for network-layer addressing and forwarding.
? What does a router normally do to the link-layer envelope? | Removes it and builds the next hop's envelope | Keeps the original Ethernet header forever | Makes it part of the application payload | Link framing is hop-local.
? What limits steady throughput on a path with links of 20 and 5 Mb/s? | The 5 Mb/s link, ignoring other bottlenecks | Their 25 Mb/s sum | Their 12.5 Mb/s average | The slowest required link bounds the path.
### osi-tcp-ip | OSI & TCP/IP Models
A student opens a course page over hostel Wi-Fi. That single click must cross the hallway router, travel across the Internet to the right server, and reach the web program running on that server. Putting all of those jobs inside one giant piece of code would mean rewriting the browser whenever Wi-Fi changed to Ethernet.
A protocol is a shared set of rules for communicating. Layered models divide networking into stacked jobs so each layer talks only to the layer right above and below it. The OSI model lists seven conceptual layers, while the practical TCP/IP (Internet) model groups them into four: Link, Internet, Transport, and Application. Each layer uses its own identifier: MAC for the next local device, IP for the final host, port for the program, and HTTP path for the resource.
Look at the mapping table for one HTTPS request (GET /index.html) heading to server 198.51.100.8 on TCP port 443. The top three OSI layers (application, presentation, and session) combine into the TCP/IP Application layer. Transport matches TCP or UDP one-to-one. Network matches the Internet layer (IPv4 or IPv6). Data link and physical combine into the Link layer for Ethernet frames, Wi-Fi radio, and cable signals.
Treat OSI as a shared vocabulary, not strict blueprint code. Real protocols blur boundaries: TLS wraps security between application and transport, and QUIC merges transport reliability and encryption on top of UDP.
! Try Changing One Detail | Switch from Wi-Fi to a wired Ethernet cable in the hostel room. Only the Link layer changes; TCP port 443, IP 198.51.100.8, and GET /index.html stay untouched.
@ table | Useful mapping of protocol responsibilities | OSI Layers | Internet Stack | Example
Application, presentation, session | Application | HTTP and application data formats
Transport | Transport | TCP or UDP
Network | Internet | IPv4 or IPv6
Data link and physical | Link | Ethernet frames and signaling
### encapsulation | Encapsulation & Decapsulation
Suppose a laptop at 192.0.2.12 sends an HTTPS request to a distant server at 198.51.100.8. The laptop cannot hand a frame directly to that remote server because it only touches the local hostel router. How does the request remember its final server while still addressing the local router on hop one?
Encapsulation wraps each layer's message inside a new header on the way down the stack. Decapsulation strips each header off on the way up. Each layer names its bundle: TCP segment at transport, IP packet at network, and Ethernet frame on the local link. Every IPv4 packet also carries a hop counter called TTL (Time To Live, starting here at 64) that routers decrement so misrouted packets never loop forever. Switch between the three stops below and compare the MAC fields with the IP destination.
At the laptop, TCP adds ports 50010 to 443, IP adds 192.0.2.12 to 198.51.100.8 with TTL 64, and Ethernet wraps everything from client MAC to router MAC. At the router, Frame 1 is stripped off, TTL drops from 64 to 63, destination IP 198.51.100.8 and TCP ports stay intact, and Frame 2 is built from router MAC to next-hop MAC. At the server, the final Ethernet frame is peeled off, IP confirms 198.51.100.8 matches, and TCP hands ordered bytes to port 443 and TLS.
In ordinary routing, IP addresses stay fixed end to end while MAC addresses change at every single hop. Real middleboxes can bend that rule: VPN tunnels add an extra outer IP header, and NAT routers intentionally rewrite addresses and ports.
! Try Changing One Detail | Suppose the packet passes through five routers with starting TTL = 64. When it reaches the server, TTL reads 59 while destination IP 198.51.100.8 and port 443 stay identical.
@ trace | Follow HTTPS bytes from 192.0.2.12 to 198.51.100.8 | Event | Transport | Network | Link Envelope
Laptop sends | TCP 50010 to 443 | 192.0.2.12 to 198.51.100.8, TTL 64 | Client MAC to router MAC
Router forwards | Same TCP segment | Destination unchanged, TTL 63 | Router MAC to next-hop MAC
Server receives | Delivered to port 443 | Destination IP matched | Final frame removed
### delay-loss-throughput | Delay, Loss & Throughput
Asha uploads a 1,500-byte video chunk across two links in a row: Link A runs at 10 Mb/s, and Link B runs at 5 Mb/s. Even when Link A pushes the chunk out fast, the upload still slows down before reaching the server. Where does every millisecond go, and what limits the steady upload rate?
Total delay has four parts: processing delay (reading headers), queueing delay (waiting behind competing traffic like Rohan's upload), transmission delay (packet bits divided by link rate), and propagation delay (signal travel time across the wire or air). Throughput is the steady delivered data rate, capped by the slowest required link, called the bottleneck. Packet loss happens when a full queue drops packets or electrical noise ruins them. Toggle the three conditions below and notice which part of the delay jumps.
First convert bytes to bits: 1,500 × 8 = 12,000 bits. On Link A at 10 Mb/s, pushing 12,000 bits onto the wire takes 1.2 ms of transmission delay. On Link B at 5 Mb/s, those same 12,000 bits take 2.4 ms. With an idle queue and 1.0 ms propagation, one-way total is 4.6 ms. Turn on Busy Queue to add 4.0 ms of waiting at the router (8.6 ms total). Switch to Long Cable to add 20.0 ms of propagation (24.6 ms total). Across all three cases, steady throughput never beats the 5 Mb/s bottleneck.
Interviews often test transmission delay versus propagation delay. An undersea fiber cable can push bits onto the wire in microseconds (high bandwidth, low transmission delay) yet still take tens of milliseconds to cross an ocean (high propagation delay).
! Try Changing One Detail | Double the chunk size from 1,500 bytes to 3,000 bytes (24,000 bits) with an idle queue. Transmission delay doubles to 2.4 ms on Link A and 4.8 ms on Link B, while the 1.0 ms propagation delay does not change.
@ table | Two-link 1,500-byte (12,000-bit) packet example | Quantity | Link A | Link B
Rate | 10 Mb/s | 5 Mb/s
Transmission delay | 1.2 ms | 2.4 ms
Steady path cap | 5 Mb/s across both links | 5 Mb/s across both links

# Data Link & Local Networks
## Framing & Access
? What is a link-layer frame for? | Delimiting a unit sent on one link | Guaranteeing global Internet routing | Executing an application request | Framing gives the receiver a link-local data unit.
? What can one parity bit always detect? | An odd number of changed bits | Every pair of changed bits | All possible corruptions | Odd flips change the calculated parity.
? Why does Wi-Fi rely on collision avoidance? | A station generally cannot reliably detect all collisions while transmitting | Wireless traffic never shares spectrum | Wi-Fi always reserves a separate physical cable | Carrier sensing and backoff reduce contention before transmission.
### framing-error-detection | Framing, Parity, Checksums & CRC
On a wire carrying millions of 1s and 0s in a row, there are no spaces between messages. A receiver has to solve two problems at once: spot where each message starts and stops, and notice if interference flipped a bit during transit.
Framing marks the boundary of one link-layer message called a frame. Error-detection codes append extra check bits computed from the payload: a parity bit ensures the total count of 1s stays even (or odd), a checksum sums fixed-size words, and a CRC (Cyclic Redundancy Check) computes a polynomial remainder that catches burst errors reliably. Before scanning the table, check what happens when two bits flip instead of one.
Start with payload 1011, which contains three 1s. Even parity appends a 1 to make 10111 (four 1s, even), so the receiver accepts it. If noise flips one bit to give 10011, the receiver counts three 1s (odd) and rejects the frame. If noise flips two bits to give 10001, the count drops to two (even again), so the single parity bit misses the corruption and passes the damaged frame.
Never mistake error detection for security. Parity, checksums, and CRCs catch accidental electrical noise, not a deliberate attacker. Anyone altering a frame intentionally can simply recompute a matching CRC unless cryptographic protection guards the data.
! Try Changing One Detail | Flip three bits in 10111 instead of two. The number of 1s changes by an odd count, so even parity flips to odd and catches the corruption.
@ table | Even-parity example using payload 1011 | Received Pattern | Number of Ones | Check
10111 | 4 | Pass
10011 | 3 | Reject
10001 | 2 | Pass despite two flips
### mac-addressing-media-access | MAC Addresses, CSMA/CD & CSMA/CA
When Asha and Rohan both sit on the same hostel Wi-Fi channel, only one laptop can transmit cleanly at a time. If both start sending the instant the air goes quiet, their radio waves overlap and scramble each other. Unlike a wired hub, a Wi-Fi card usually cannot listen accurately while shouting at full power.
A MAC address (Media Access Control address) is a hardware identifier used to address frames on a single local link. Media access protocols coordinate who speaks next: legacy shared Ethernet used CSMA/CD (listen first, stop and back off if a collision is detected mid-send), while Wi-Fi uses CSMA/CA (listen first, wait a random backoff countdown to avoid colliding, and confirm receipt with a link-layer ACK). Follow why Rohan freezes his countdown in the trace below.
Both Asha (A) and Rohan (B) have frames ready when the channel turns idle. A rolls backoff 2 and B rolls backoff 4. A reaches zero first and transmits, making the channel busy. Rather than letting his counter expire mid-transmission, B freezes his countdown at 2. Once A receives an ACK and the channel returns to idle, B resumes counting down, hits zero, and transmits while A waits.
Two details show up frequently in interviews. First, modern switched Ethernet uses full-duplex point-to-point cables, so collisions and CSMA/CD no longer happen on typical wired ports. Second, Wi-Fi faces the hidden node problem: A and B can both hear the access point without hearing each other, so listening first cannot prevent every collision.
! Try Changing One Detail | Suppose A and B both roll the exact same backoff counter of 3. Both count to zero together, collide, fail to get an ACK, and pick fresh random counters from a wider range.
@ trace | Wi-Fi stations share one hostel channel | Event | Asha (A) | Rohan (B) | Channel
Both have frames | Backoff 2 | Backoff 4 | Idle
A reaches zero | Transmitting | Freezes at 2 | Busy
A receives ACK | Done | Resumes countdown | Idle
B reaches zero | Waiting | Transmitting | Busy

## Switching & Resolution
? What source field does an Ethernet switch learn? | Source MAC and ingress port | Destination TCP port | The packet's HTTP host | Learning records where frames originated.
? Does ordinary unknown-unicast flooding cross VLANs? | No, the forwarding domain is the VLAN | Yes, always through every VLAN | It skips every local port | The VLAN bounds the flooding domain.
? What does a host ARP for when the destination is off-subnet? | Its next hop, usually the default gateway | The remote Internet host's MAC | The DNS resolver's port | ARP resolves the link-local next hop.
### mac-learning | Switches & MAC Learning
A brand-new hostel switch boots with a completely blank notebook. Host A plugs into port 1 and sends a frame addressed to Host B on port 2. Because the switch has never seen B before, how can it deliver that first frame and avoid bothering every port next time?
An Ethernet switch learns where devices live by inspecting the source MAC address and incoming (ingress) port of every arriving frame and saving that pair in its MAC table (forwarding table). Then it looks up the destination MAC: if found, it forwards strictly out that single port; if unknown, it floods copies out every eligible port except the one the frame arrived on. Predict what the switch learns when B replies.
Start with an empty MAC table. Frame 1 goes from A to B on port 1: the switch records A on port 1, sees B is unknown, and floods eligible ports so B gets a copy. Frame 2 is B replying to A on port 2: the switch records B on port 2, finds A already listed on port 1, and forwards straight to port 1 without flooding. Frame 3 goes from A to B again: now both addresses are known, so it forwards directly out port 2.
Learned entries are temporary, not permanent. Switches age out idle entries after a timeout, update a port immediately if you move a cable, and scope every MAC table strictly inside its VLAN. True broadcast frames still go to every port in that VLAN.
! Try Changing One Detail | Unplug Host A from port 1 and plug it into port 4. The next frame A sends arrives on port 4, so the switch updates its table entry for A to port 4.
@ trace | A and B exchange frames on ports 1 and 2 | Event | Learned A | Learned B | Decision
A sends to B | port 1 | Unknown | Flood eligible ports
B replies to A | port 1 | port 2 | Forward to port 1
A sends again | port 1 | port 2 | Forward to port 2
### vlans | VLANs & Broadcast Domains
A college building runs office computers and lab machines off the same physical hallway switches. Broadcast traffic from the office should never wake up lab machines, yet buying two completely separate sets of switches would double the hardware cost.
A VLAN (Virtual Local Area Network) divides one physical switch into separate Layer 2 broadcast domains in software. An access port connects one end device and carries untagged frames for a single VLAN. A trunk port connects two switches and inserts an 802.1Q tag (a 4-byte VLAN ID) so both switches keep virtual networks separated across one shared cable. Watch Lab VLAN 20 as an office VLAN 10 broadcast crosses the trunk.
An office PC sends an untagged broadcast into an access port assigned to VLAN 10. The first switch classifies it as VLAN 10 and keeps Lab VLAN 20 untouched. To carry that frame across the shared trunk cable to the second switch, it stamps Tag 10 onto the frame. The peer switch reads Tag 10 on ingress, strips the tag on exit, and sends copies only out its own VLAN 10 access ports. Lab VLAN 20 receives zero copies at every single step.
Trunk configurations must match on both ends of a switch-to-switch cable, or traffic lands in the wrong network or drops silently. Because VLANs create separate Layer 2 islands, moving a packet from VLAN 10 to VLAN 20 always requires Layer 3 routing through a router, Layer 3 switch, or firewall.
! Try Changing One Detail | An office PC in VLAN 10 sends a packet to a lab server in VLAN 20. Even if both plug into the exact same switch chassis, the frame must go to a router first.
@ trace | VLAN 10 broadcast crosses a trunk to a second switch | Event | Access Port | Trunk | Lab VLAN 20
Office frame received | Untagged to VLAN 10 | Queued | No copy
Switch sends over trunk | Classified VLAN 10 | Tag 10 added | No copy
Peer switch forwards | Out VLAN 10 ports only | Tag 10 read at ingress | No copy
### arp | ARP Address Resolution
Your laptop at 192.0.2.12 wants to send a packet toward remote server 198.51.100.8, and its routing table says to hand the packet to default gateway 192.0.2.1. The IP header is ready, yet Ethernet still refuses to transmit without a destination MAC address. Whose MAC should the laptop ask for, and how does it find out?
ARP (Address Resolution Protocol) maps a known IPv4 next-hop address to a local hardware MAC address. First the host checks its ARP cache. On a miss, it broadcasts an Ethernet frame (FF:FF:FF:FF:FF:FF) asking the whole local subnet who owns that IP. The matching owner sends a direct unicast reply with its MAC, and the sender caches the answer. Toggle between Remote 198.51.100.8 and Local 192.0.2.30 below before checking the trace.
With an empty cache and a remote destination (198.51.100.8), the packet waits while the laptop broadcasts "Who has 192.0.2.1?" because the gateway is the local next hop. Only the gateway replies directly with its MAC, filling the cache with .1 to gateway MAC. Now the laptop wraps the waiting IP packet (still destined for 198.51.100.8) inside an Ethernet frame addressed to the gateway MAC and sends it. If the destination were local (192.0.2.30), the laptop would ARP directly for .30 instead.
Never say a host ARPs for a remote website's MAC address. ARP broadcasts stop at the local router and never cross the Internet. In IPv6 networks, Neighbor Discovery replaces ARP entirely.
! Try Changing One Detail | Wait until the ARP cache already holds 192.0.2.1 to gateway MAC, then open a second tab to 198.51.100.8. The laptop skips the broadcast completely and transmits the frame immediately.
@ trace | Resolve IPv4 gateway 192.0.2.1 | Event | ARP Cache | Ethernet Destination | Payload
Packet awaits next hop | Empty | FF:FF:FF:FF:FF:FF (broadcast) | Who has 192.0.2.1?
Gateway replies | .1 to gateway MAC | Laptop MAC (unicast) | ARP reply
Host sends queued packet | .1 to gateway MAC | Gateway MAC | Original IP packet

# Network Layer (IP & Routing)
## IP Addressing
? What rule chooses between two matching prefixes? | Longest matching prefix | Largest host number | First configured prefix without exception | A longer prefix describes a more specific range.
? Which prefix is the smallest usual IPv4 LAN subnet for 30 hosts? | /27 | /28 | /29 | /27 has 32 total addresses and conventionally 30 host addresses.
? What often distinguishes two flows sharing one public NAT address? | Translated transport ports | Their common Ethernet preamble | The length of each DNS name | Port mappings let NAT recover the internal destination.
### ipv4-cidr | IPv4 & CIDR
A router holds three entries for the 192.0.2.0/24 block: the full /24 plus both halves (/25). Now a packet arrives addressed to 192.0.2.140. Two of those entries match at the exact same time. Which rule breaks the tie so traffic goes to the right subnet?
An IPv4 address is a 32-bit number identifying an interface. CIDR (Classless Inter-Domain Routing) writes a block as a starting address, a slash, and how many leading bits are fixed as the network prefix (for instance, /24 fixes 24 bits and leaves 8 bits, or 256 addresses). When several table entries match a destination, routers pick the longest matching prefix, meaning the biggest slash number and smallest, most specific range. Click between /24, /25, and /26 above to track .140.
Check 192.0.2.140 against each prefix. The broad entry 192.0.2.0/24 covers .0 through .255, so it matches. The lower half 192.0.2.0/25 covers .0 through .127, so it does not match and is excluded. The upper half 192.0.2.128/25 covers .128 through .255, so it matches too. Because /25 is longer (more specific) than /24, the router selects 192.0.2.128/25.
Configuration order never decides the winner; specificity always does. Also remember that selecting a matching prefix only picks the next hop IP; the router still relies on ARP (or IPv6 Neighbor Discovery) to put a MAC address on the outgoing frame.
! Try Changing One Detail | Add a single-host route 192.0.2.140/32 to the same table. Because /32 is longer than /25 and /24, packets to .140 now follow the /32 entry while .141 still uses /25.
@ table | Match destination 192.0.2.140 | Prefix | Matches? | Selection
192.0.2.0/24 | Yes | Less specific
192.0.2.128/25 | Yes | Chosen (longest)
192.0.2.0/25 | No | Excluded
### subnetting-vlsm | Subnetting & VLSM
A campus building gets one 192.0.2.0/24 block (256 addresses) to split across three rooms: 60 hosts for the main lab, 28 for the seminar room, and 12 for the admin office. Giving every room an equal 64-address slice wastes space fast. How do you size each slice tightly without leaving awkward gaps?
Subnetting splits a parent IP block into smaller networks. VLSM (Variable-Length Subnet Masking) lets those subnets have different prefix lengths inside the same parent block. Because binary masks only slice on powers of two, and standard LAN subnets reserve the first address (network ID) and last address (broadcast), a block of size N provides N - 2 usable hosts. Predict which prefix fits 60 hosts with the least waste, then compare Largest First with 12-Host First below.
Allocating largest first keeps every subnet aligned to a clean power-of-two boundary. The 60-host lab gets /26 (64 total, .0 to .63, usable .1 to .62). Starting right after at .64, the 28-host room gets /27 (32 total, .64 to .95, usable .65 to .94). Starting at .96, the 12-host office gets /28 (16 total, .96 to .111, usable .97 to .110), leaving 144 contiguous addresses (.112 to .255) free. Switch the toggle to 12-Host First to see how placing /28 at .0 strands a 16-address gap (.16 to .31) before /27 can start at .32.
Check alignment rules on exams: a /26 must start on a multiple of 64 (.0, .64, .128, .192), never at .16 or .48. Two special cases also break the N - 2 rule: point-to-point router links often use /31 with both addresses usable, and /32 identifies a single host route.
! Try Changing One Detail | Suppose the seminar room grows from 28 hosts to 31 hosts. A /27 only offers 30 usable hosts, so it must upgrade to a /26 (62 usable hosts).
@ table | VLSM layout from 192.0.2.0/24 (largest first) | Need | Prefix | Block | Usable Host Range
60 hosts | 192.0.2.0/26 | .0 to .63 | .1 to .62
28 hosts | 192.0.2.64/27 | .64 to .95 | .65 to .94
12 hosts | 192.0.2.96/28 | .96 to .111 | .97 to .110
### ipv6-nat | IPv6 & Address Translation
Both Asha (10.0.0.2) and Rohan (10.0.0.3) connect out from hostel Wi-Fi through one shared public IPv4 address: 198.51.100.4. By sheer coincidence, both laptops pick source port 40000. When a web reply returns to 198.51.100.4, how does the hostel router know which laptop should receive it?
IPv4 has only 32-bit addresses, so private networks share one public IP using NAT (Network Address Translation), almost always paired with PAT (Port Address Translation), which rewrites each outgoing connection's source port to a unique temporary public port. IPv6 solves the shortage directly with 128-bit addresses (for example, 2001:db8::12) so every device can hold a global address without sharing one. Track the mapping table below to follow both flows.
When Asha connects from 10.0.0.2:40000, the router rewrites her source to 198.51.100.4:51001 and saves that pairing. When Rohan connects from 10.0.0.3:40000, port 51001 is already taken, so the router assigns 198.51.100.4:51002 instead. Later, when a reply arrives addressed to 198.51.100.4:51001, the router matches port 51001 in its table and forwards the packet back to 10.0.0.2:40000 without touching Rohan's flow.
NAT is not a security firewall, and IPv6 does not leave devices unprotected by default. NAT simply blocks unsolicited inbound packets as a side effect of missing table entries; real security policy on both IPv4 and IPv6 always comes from explicit firewall rules.
! Try Changing One Detail | Suppose an unsolicited packet arrives at 198.51.100.4:55555 with no matching NAT entry. The router does not know which internal laptop owns port 55555, so it drops the packet.
@ trace | Two hostel flows share public IP 198.51.100.4 | Event | Internal Source | Public Mapping | Return Target
Asha connects | 10.0.0.2:40000 | 198.51.100.4:51001 | 10.0.0.2:40000
Rohan connects | 10.0.0.3:40000 | 198.51.100.4:51002 | 10.0.0.3:40000
Reply to 51001 | Not needed | Existing mapping | 10.0.0.2:40000

## Routing
? What does a link-state router compute from its topology view? | Shortest paths according to link metrics | TCP receive windows | Ethernet parity bits | It runs a shortest-path procedure such as Dijkstra.
? What is exchanged in basic distance-vector routing? | Estimates of destination costs | Flooded link-state advertisements for every edge | Only local interface MAC addresses | Neighbors advertise what they believe destinations cost.
? Why might BGP choose a longer AS path? | Local routing policy can have higher priority | It is required to maximize path length | Routers know every inter-AS link cost | BGP route decisions are policy-driven.
### link-state-routing | Link-State Routing & Dijkstra
Three campus routers, A, B, and C, sit in a triangle. The direct link A to C costs 5, A to B costs 1, and B to C costs 2. Every router needs the cheapest path to every other router without forwarding packets in circles. How can router A compute its best path reliably?
Link-state routing (such as OSPF) floods tiny neighbor reports called LSAs (Link-State Advertisements) so every router builds the same complete topology map. Each router then runs Dijkstra's algorithm locally: it settles the closest unsettled node, checks whether routing through it beats the current best cost to neighbors (called relaxation), and installs the winning next hop in its forwarding table. Predict the final cost from A to C before reading the trace.
Start at A with direct costs recorded: A is settled at 0, B is 1, and C is 5 via the direct link. Next, B has the smallest unsettled cost (1), so A settles B and relaxes B's link to C: going A to B to C costs 1 + 2 = 3, which beats 5, so C updates to 3 via B. Finally, A settles C at cost 3 and installs B as its next hop for traffic heading to C.
Dijkstra requires nonnegative link costs to guarantee correct shortest paths. Routers do not run Dijkstra for every packet; they run it only when the map changes, write the finished next hops into fast forwarding tables, and wait for all routers to agree (convergence).
! Try Changing One Detail | Increase the B to C link cost from 2 to 6. Now A to B to C costs 1 + 6 = 7, which is worse than direct 5, so A keeps the direct A to C route.
@ trace | Compute A's shortest route to C | Event | Settled | Cost B | Cost C
Read A's direct links | A | 1 | 5 via direct
Relax B's link to C | A, B | 1 | 3 via B
Settle C | A, B, C | 1 | 3 installed
### distance-vector | Distance Vector & Bellman-Ford
In a different protocol, router A never receives a full campus map. It knows only its direct links: A to C costs 6, and A to B costs 1. Neighbor B shares only one summary: its own best distance to C. How can A still discover a shorter route, and what happens if B loses that path?
Distance-vector routing (such as classic RIP) shares cost estimates strictly with direct neighbors. Each router applies the Bellman-Ford update rule: add your link cost to a neighbor plus that neighbor's advertised estimate, and pick whichever total is lowest. Notice how different this input is from link-state routing, where every router saw the whole graph.
At first, A has no estimate from B, so it chooses the direct link to C at cost 6. Then B advertises that it can reach C at cost 2. A calculates 1 + 2 = 3 and switches its route to C toward neighbor B at cost 3. Later, B's link fails and B withdraws that route. A immediately drops the unavailable estimate via B and falls back to its direct link to C at cost 6.
Because routers trust second-hand summaries, bad news travels slowly and temporary disagreements can cause routing loops, including count-to-infinity where routers bounce rising numbers back and forth. Mitigations include split horizon (never advertise a route back where you learned it) and route poisoning (mark failed routes unreachable).
! Try Changing One Detail | Suppose B keeps its route to C alive at cost 2, while link A to B rises from 1 to 6. Now going via B costs 6 + 2 = 8, so A switches back to its direct link at cost 6.
@ trace | Destination C as seen by router A | Event | Direct Cost | Estimate Via B | A Chooses
Initial local route | 6 | Unknown | C at 6
B advertises 2 | 6 | 3 | B at 3
B withdraws | 6 | Unavailable | C at 6
### bgp | BGP & Autonomous Systems
The global Internet consists of giant independent networks called Autonomous Systems (ASes), such as ISPs, cloud providers, and universities. Suppose a university has two routes to the same destination: a paying customer path crossing 3 ASes and an upstream provider path crossing 2 ASes. Why might the university deliberately send traffic down the longer path?
BGP (Border Gateway Protocol) exchanges reachable IP prefixes between ASes using policy rather than raw hop count. Each route carries attributes including AS_PATH (the sequence of networks crossed, used for loop detection and tie-breaking) and local preference (an internal operator score reflecting business agreements). Higher local preference wins before BGP ever compares AS_PATH lengths.
Check the two routes in the table below. The provider route looks shorter with AS_PATH length 2, while the customer route crosses 3 ASes. Because policy assigns local preference 200 to the customer route and 100 to the provider route, BGP evaluates local preference first and selects the longer customer route.
BGP is not a giant Dijkstra run across the planet. Business policy overrides length, and AS_PATH counts networks crossed while hiding how many routers or kilometers of fiber sit inside each AS, so a shorter AS_PATH never guarantees lower latency or higher bandwidth.
! Try Changing One Detail | Set local preference to 100 on both routes so they tie on policy. Now BGP moves down its decision list and prefers the provider route because AS_PATH length 2 is shorter than 3.
@ table | Two eligible paths for the same prefix | Path | AS_PATH Length | Local Preference
Customer route | 3 | 200 (preferred by policy)
Provider route | 2 | 100

# Transport Layer
## UDP & TCP Basics
? What do transport ports help identify? | Application endpoints on a host | Physical ports on each router | IP prefix sizes | Ports let the host direct payloads to the right socket.
? Does a UDP send guarantee the datagram arrives? | No, reliability is up to the application if needed | Yes, via a built-in acknowledgment | Yes, if the port is under 1024 | UDP has no built-in retransmission.
? With initial TCP sequence 100 and a SYN, what acknowledgment covers the SYN? | 101 | 100 | 102 | SYN consumes one sequence number.
### ports-demultiplexing | Ports & Socket Demultiplexing
Two browser tabs on the same laptop (192.0.2.4) open HTTPS connections to the exact same web server (198.51.100.8:443) at the same time. When replies arrive on port 443, how does the operating system hand each stream to the right connection without mixing their bytes?
A transport port is a 16-bit number naming an application endpoint on a host, and a socket is the software mailbox attached to it. Demultiplexing routes incoming segments to the correct socket using the protocol plus the full 4-tuple: source IP, source port, destination IP, and destination port.
Compare the two rows below hitting 198.51.100.8:443. Both share client IP 192.0.2.4, destination IP 198.51.100.8, and destination port 443. The only difference is the client's source port: 50010 on row one and 50011 on row two. That single field creates two distinct 4-tuples, so the server delivers them cleanly to Established A and Established B.
Web servers are never limited to one connection per port 443. Because TCP demultiplexes on the full 4-tuple, one listener can serve thousands of simultaneous clients, and because IP marks TCP separately from UDP, TCP port 443 and UDP port 443 (used by QUIC) can coexist on the exact same machine.
! Try Changing One Detail | Suppose a second student at 192.0.2.9 also picks source port 50010 to reach 198.51.100.8:443. Because the source IP differs, the 4-tuple is still unique and gets its own socket.
@ table | Two flows reaching the same HTTPS listener | Source | Destination | Socket
192.0.2.4:50010 | 198.51.100.8:443 | Established A
192.0.2.4:50011 | 198.51.100.8:443 | Established B
### udp | UDP Header & Use Cases
A live game or voice call sends a tiny 12-byte update every few milliseconds. If one old update disappears, waiting for a retransmission only freezes the call behind stale data. Why add TCP's handshake and ordering machinery when fresh updates matter more?
UDP (User Datagram Protocol) is a minimal, connectionless transport protocol that sends self-contained datagrams with no handshake, no acknowledgments, and no automatic ordering. Its entire header takes just 8 bytes split into four 2-byte fields: source port, destination port, total length, and checksum. Any reliability or retry logic stays in the application.
Inspect the 12-byte payload in the table below. Source port 50000 gives the return endpoint, and destination port 9000 targets the server program. The length field reads 20 bytes: 8 bytes of UDP header plus 12 bytes of payload. The checksum detects accidental bit corruption along the path.
UDP being lightweight does not mean it is safe to blast traffic blindly. UDP has zero built-in congestion control, so protocols built on top (like QUIC or video streaming apps) must pace themselves. Sending a datagram bigger than the path MTU (Maximum Transmission Unit, the largest single packet a link carries) risks IP fragmentation or packet drops.
! Try Changing One Detail | Change the payload from 12 bytes to 100 bytes. The UDP header stays 8 bytes, so the length field updates to 108 bytes.
@ table | UDP header fields in a 12-byte payload example | Field | Value | Purpose
Source port | 50000 | Reply endpoint
Destination port | 9000 | Receiving endpoint
Length | 20 bytes | Header (8 B) plus payload (12 B)
Checksum | Computed value | Detects corruption according to rules
### tcp-handshake | TCP Handshake, Reliability & Teardown
IP packets can arrive late, duplicated, out of order, or never at all. Applications like file uploads and web pages still need an exact, ordered stream of bytes. Before sending data, how do a client and server agree on their starting byte numbers and confirm both directions work?
TCP (Transmission Control Protocol) provides a reliable, ordered byte stream over IP. A 3-way handshake (SYN, SYN-ACK, ACK) sets each side's independent initial sequence number (ISN). Each SYN and FIN flag consumes 1 sequence number even without payload bytes, and data consumes its byte length. Acknowledgments are cumulative: an ACK names the next contiguous byte expected in order. Teardown closes one direction at a time with FIN, and the active closer enters TIME-WAIT so late packets expire safely. Try changing either ISN above before checking the ladder.
With client ISN 100 and server ISN 700, the client enters SYN-SENT and sends SYN seq=100. The server replies SYN seq=700, ACK=101 and moves to SYN-RECEIVED. The client sends ACK=701 and enters ESTABLISHED; the server enters ESTABLISHED on receipt. Sending 100 bytes of payload uses sequence numbers 101 through 200, so the server replies with ACK=201. Use the ladder tabs to view an out-of-order gap (1600 arriving before 1500 holds ACK at 1500) and FIN teardown.
TCP carries a stream of bytes, not separate messages. Two send calls can merge into one read, so applications must define their own message boundaries (such as a length prefix or newline). Also note that closing is half-duplex: receiving a FIN stops one direction while the peer can still finish sending.
! Graceful Close in Both Directions | If the client sends FIN at sequence 501, the server acknowledges 502 and can keep sending. When the server later sends FIN at 902, the client acknowledges 903 and enters TIME-WAIT so delayed old segments expire and a lost final ACK can be resent.
! A Missing Range of Bytes | If the receiver holds bytes through 1499 and receives 1600 to 1699 next, its cumulative ACK stays at 1500. Once the missing 1500 to 1599 bytes arrive, the ACK jumps past the contiguous buffer to 1700.
@ trace | Handshake with initial sequence numbers 100 and 700 | Event | Client | Server | Segment
Client opens | SYN-SENT | LISTEN | SYN seq=100
Server replies | SYN-SENT | SYN-RECEIVED | SYN seq=700, ACK=101
Client acknowledges | ESTABLISHED | ESTABLISHED on receipt | ACK=701

## Flow & Congestion Control
? What does the advertised receive window protect? | Receiver buffer capacity | Router table capacity | DNS cache lifetime | It limits data sent beyond the receiver's available space.
? What does the congestion window estimate? | How much traffic the network path can accept in flight | Exactly how many bytes fit in receiver RAM | The number of applications using the port | It is the sender's congestion-control limit.
? Why can an acknowledgment open room for more sending? | It advances the acknowledged portion of the send window | It creates extra physical links | It changes the server's assigned IP | Acknowledged bytes no longer occupy flight allowance.
### sliding-window | Sliding Window & Flow Control
A fast laptop uploading a project video can easily send bytes faster than a busy receiving server reads them out of memory. Even when the hostel Wi-Fi is wide open, blasting more bytes than the receiver can hold forces the receiver to drop data. How does TCP keep the sender paced to both the receiver and the network?
Flow control protects the receiver's buffer using the receive window (rwnd), advertised on every ACK. Congestion control protects shared router queues using the sender's own congestion window (cwnd). The sender tracks bytes in flight (sent but not yet acknowledged) and keeps that count within the smaller of rwnd and cwnd. Watch which limit turns active in the four tabs above.
Start with rwnd = 3,000 B and cwnd = 4,000 B, so min(rwnd, cwnd) = 3,000 B (rwnd is the tighter cap). Sending 2,000 B leaves 1,000 B of room. When an ACK confirms the first 1,000 B, bytes in flight drop to 1,000 B and open room rises to 2,000 B. Sending two more 1,000 B chunks fills all 3,000 B in flight, leaving 0 B room. Now switch to Network Tight (cwnd = 1,500 B): even though rwnd still offers 3,000 B, cwnd becomes the tighter cap and limits open room to 500 B.
Never treat rwnd and cwnd as one number. A generous receiver buffer cannot stop router congestion in the middle of the network, and a wide-open link cannot rescue a slow receiver. When rwnd hits zero, the sender pauses and sends tiny periodic probes to learn when space reopens.
! Try Changing One Detail | Keep rwnd at 3,000 B and raise cwnd from 1,500 B back to 4,000 B with 1,000 B in flight. Immediately rwnd becomes the tighter cap again and open room expands from 500 B to 2,000 B.
@ trace | Window size rwnd = 3,000 B and cwnd = 4,000 B (then tight) | Event | In Flight | rwnd | cwnd | Open Room
Send initial 2,000 B | 2,000 B | 3,000 B | 4,000 B | 1,000 B
ACK first 1,000 B | 1,000 B | 3,000 B | 4,000 B | 2,000 B
Send two 1,000 B chunks | 3,000 B | 3,000 B | 4,000 B | 0 B
Network tight (1,000 B in flight) | 1,000 B | 3,000 B | 1,500 B | 500 B
### tcp-congestion-control | Slow Start, AIMD & Fast Retransmit
When Asha starts uploading her project video on hostel Wi-Fi, her laptop does not know how much free capacity the shared link has. Sending 100 packets instantly could overflow the router queue and drop Rohan's upload too. How does TCP discover safe speed and back off when loss strikes?
Congestion control tracks cwnd (measured here in MSS, maximum-sized segments) alongside a handoff point called ssthresh (slow-start threshold). During slow start, cwnd roughly doubles every round-trip time (RTT). Above ssthresh, congestion avoidance switches to AIMD (Additive Increase, Multiplicative Decrease), adding about 1 MSS per clean RTT and cutting back sharply on loss. Three duplicate ACKs trigger fast retransmit to resend the missing segment right away, while a full retransmission timeout (RTO) signals heavier congestion. Compare both loss curves above.
Start with cwnd = 1 MSS and initial ssthresh = 8 MSS. Slow start doubles cwnd each RTT: 1, 2, 4, and 8 at RTT 3. Crossing ssthresh switches to AIMD (+1 per RTT), reaching 9, 10, 11, and 12 MSS at RTT 7. At RTT 8, loss strikes, so new ssthresh becomes half the peak: 6 MSS. On 3 duplicate ACKs, fast recovery keeps cwnd at 6 and climbs linearly (7, 8, 9). On a hard timeout, cwnd resets to 1 and climbs via slow start (2, 4, 6) back toward ssthresh.
Real operating systems run newer variants such as CUBIC or BBR that adjust growth and backoff shapes, so treat Reno doubling and halving as the clean baseline model. Keep the core contrast clear: 3 duplicate ACKs show later packets are still getting through, whereas a timeout means the path went quiet.
! What AIMD Changes | Adding 1 MSS per clean RTT lets competing uploads share the link gradually. Cutting back by half on duplicate ACKs or resetting to 1 MSS on a timeout clears overflowing router queues quickly.
@ trace | Congestion window in MSS (initial ssthresh = 8) | RTT | cwnd (3 Dup ACKs) | cwnd (Timeout) | Phase
RTT 0 to 3 | 1, 2, 4, 8 | 1, 2, 4, 8 | Slow start (doubles)
RTT 4 to 7 | 9, 10, 11, 12 | 9, 10, 11, 12 | AIMD (+1 per RTT)
RTT 8 (loss) | 6 (ssthresh = 6) | 1 (ssthresh = 6) | Multiplicative backoff
RTT 9 to 11 | 7, 8, 9 | 2, 4, 6 | Recovery

# Application Layer & Security
## Web & Naming
? Who usually follows DNS referrals for a stub resolver? | Its recursive resolver | The Ethernet switch | The HTTP origin | The recursive resolver performs the lookup work.
? Which protocol multiplexes HTTP streams over QUIC? | HTTP/3 | HTTP/1.0 | HTTP/1.1 | HTTP/3 is mapped to QUIC.
? Why can loss stall independent HTTP/2 streams on one connection? | TCP delivers the connection's bytes in order | HTTP/2 disables multiplexing when TLS is enabled | Browsers close the socket on every single packet drop | A gap in the TCP stream delays bytes for other streams until retransmitted.
### dns-resolution | Recursive & Iterative DNS
A browser wants to visit www.example.test, yet IP packets only understand numeric addresses like 198.51.100.8. Storing every website address on the planet inside your laptop would never stay up to date. How does the browser discover the IP without doing the search alone?
DNS (Domain Name System) translates human domain names into IP addresses using a hierarchy of servers. Your device's stub resolver sends one recursive query to a recursive resolver (often run by your ISP or campus). On a cache miss, that resolver runs iterative queries: first asking a root server, then the .test TLD (Top-Level Domain) server, and finally the authoritative server owning the domain. Each answer carries a TTL (Time To Live) in seconds telling the resolver how long to reuse it. Switch between Cold, Warm, and Expired above.
On a Cold miss, 4 queries happen in total: browser to resolver, resolver to root (referred to .test), resolver to .test (referred to authoritative), and resolver to authoritative, which returns 198.51.100.8 with TTL 300 s. Sixty seconds later (Warm), 240 s remain on the TTL, so the resolver answers right away in 1 query and skips all three hierarchy servers. At second 301 (Expired), TTL hits 0, forcing a fresh lookup.
DNS only returns an address; it never opens the web connection itself. Real lookups may also follow CNAME aliases, cache negative "name not found" results, or check DNSSEC signatures. Raising TTL speeds repeat visits at the cost of slower cutovers when a server moves to a new IP.
! Try Changing One Detail | Move a server from 198.51.100.8 to 198.51.100.99 while resolvers still hold a 300-second cached answer. Users whose resolver just cached it keep reaching .8 until their TTL counts down to 0.
@ trace | Cold, warm, and expired DNS lookups for www.example.test | State | Queries Sent | TTL Left | Result
Cold cache | 4 total | Stored 300 s | Root, .test, authoritative return 198.51.100.8
Warm (+60 s) | 1 to resolver | 240 s | Cached 198.51.100.8 returned directly
Expired (+301 s) | 4 total | 0 s then reset 300 s | Hierarchy queried again
### http-versions | HTTP/1.1, HTTP/2 & HTTP/3
A web page needs both style.css and hero.png to finish loading. If one packet belonging to hero.png drops on hostel Wi-Fi, does the browser still receive style.css right away, or does the stylesheet freeze behind the missing image byte?
HTTP defines how browsers and servers exchange requests and responses. HTTP/1.1 sends plain-text messages sequentially per connection, often opening extra connections for parallelism. HTTP/2 multiplexes binary streams over one shared TCP connection. HTTP/3 runs those streams over QUIC (built on UDP) to remove transport-level head-of-line blocking, where one lost packet freezes unrelated streams sharing one ordered byte line. Toggle packet loss above to compare all three versions.
With no loss, HTTP/2 and HTTP/3 both interleave style.css and hero.png smoothly over one connection. Now drop one hero.png packet. On a single HTTP/1.1 connection, style.css waits behind hero.png. On HTTP/2, TCP still insists on delivering the entire connection's bytes strictly in order, so the missing hero.png bytes stall style.css too until retransmission arrives. On HTTP/3, QUIC tracks ordering per stream, so style.css arrives immediately even while the image stream waits for its resend.
HTTP/3 does not magically defeat bad networks: congestion control still slows all streams sharing a choked link, and strict firewalls sometimes block or throttle UDP, which is why browsers fall back to HTTP/2 or HTTP/1.1 automatically.
! Try Changing One Detail | Open two separate TCP connections in HTTP/1.1, one for hero.png and one for style.css. Now losing a packet on the image connection does not stall the CSS connection, at the cost of extra handshakes and overhead.
@ table | Fetch style.css and hero.png on one connection | Version | Multiplexing | When hero.png Loses a Packet
HTTP/1.1 | Ordered messages on 1 conn | style.css waits behind hero.png
HTTP/2 | Binary streams over 1 TCP | TCP gap stalls style.css too
HTTP/3 | Streams over QUIC (UDP) | style.css delivers while image stream waits

## Security & Edge
? What does HTTPS authenticate by default when correctly verified? | The server identity for the requested name | Every file stored by the server | All other users of the application | The client checks the certificate and handshake proof.
? Which load-balancer layer can route by an HTTP path? | Layer 7 | Layer 2 only | Layer 4 without parsing HTTP | Path routing requires application-layer information.
? Why can a CDN reduce repeated origin reads? | An eligible cached edge copy can serve the response | Every request must bypass the edge | DNS rewrites the content body | Cache hits serve content near the client.
### tls-https | TLS 1.3 & HTTPS
Over shared hostel Wi-Fi, anyone nearby could try to read plain HTTP traffic or pretend to be www.example.test. Before sending a password or cookie, the browser needs two guarantees: proof that it reached the real server, and encryption keys nobody eavesdropping can guess.
HTTPS runs HTTP inside TLS 1.3 (Transport Layer Security). The browser names the domain using SNI (Server Name Indication), both sides mix fresh temporary values using ECDHE (ephemeral key exchange) to compute shared keys, the server proves identity with a signed X.509 certificate chain and matching private-key signature, and both verify the transcript with Finished messages. Step through the four stages above and note the exact moment HTTP begins.
In ClientHello, the browser offers supported ciphers, a key share, and SNI in plaintext negotiation. In the server flight, handshake encryption turns on while the server sends its X.509 certificate and proof of holding the private key; right here the browser verifies server identity. Both sides then exchange Finished messages to lock in application keys. Only after Finished does the encrypted HTTP GET /index.html leave the browser.
Verified HTTPS proves who you connected to and prevents snooping or tampering in transit. It does not guarantee that a site is trustworthy, free of bugs, or checking user login permissions properly once the decrypted request arrives at the server.
! Try Changing One Detail | Suppose an imposter intercepts the connection with a self-signed or mismatched certificate for www.example.test. The browser detects the failed check during the server certificate step and aborts before sending HTTP data.
@ trace | TLS 1.3 handshake for www.example.test | Event | Browser | Server | Data State
ClientHello | Offers ciphers, key share, SNI | Picks parameters | Plaintext setup
Server cert flight | Verifies cert and domain | Sends X.509 cert and proof | Handshake encrypted
Finished exchange | Confirms transcript | Confirms transcript | Application keys ready
HTTP request | Sends GET /index.html | Decrypts and responds | Encrypted in transit
### firewalls-load-balancers-cdn | Firewalls, Load Balancers & CDNs
When thousands of students request /images/logo.png during fest week, letting every packet hit one application server wastes CPU and opens the door to unwanted port scans. Putting specialized checkpoints in front keeps traffic fast and safe.
Three edge components split the work: a stateful firewall tracks active connections and enforces allow or deny rules (for example, allowing TCP port 443 and dropping stray ports); a load balancer spreads requests across healthy servers at Layer 4 (IP and port) or Layer 7 (reading HTTP hosts and URL paths like /images/*); and a CDN (Content Delivery Network) caches popular copies at nearby edge servers to spare the origin. Predict which request never touches the origin below.
First request for /images/logo.png passes the firewall on port 443, misses the CDN edge cache, routes through the Layer 7 load balancer matching /images/* to the origin, and saves an eligible copy at the edge. The second request hits the CDN edge and returns instantly with 0 origin requests. After the cache entry expires, the edge treats it as stale and sends a conditional refresh toward the origin to update the copy. Choose Blocked Port to watch the firewall drop traffic before it even reaches the CDN.
Never cache private, user-specific responses on a shared CDN edge unless strict cache-control rules prevent reuse. Mixing up cache keys can leak one logged-in user's page to another user.
! Where Each Decision Happens | A stateful firewall permits TCP port 443 and tracks connection state. An L4 balancer chooses a backend using IPs and ports. An L7 reverse proxy inspects /images/logo.png to pick the image pool. A CDN edge answers cache hits before traffic reaches the origin.
@ trace | Requests for /images/logo.png through the edge | Event | Firewall | CDN Edge | Origin
First request | Allow 443 | Miss (stores copy) | Serves image
Second request | Allow 443 | Hit (serves copy) | Unused (0 hits)
After expiry | Allow 443 | Stale (revalidates) | Conditional refresh
Blocked port | Drop | Unreached | Unused (0 hits)
`)
