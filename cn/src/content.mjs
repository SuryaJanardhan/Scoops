import { readCourse } from '../../packages/core/src/course-data.mjs'

export const cnGroups = readCourse(`
# Network Foundations
## Core Concepts
? Which design reserves capacity for a session? | Circuit switching | Connectionless packet forwarding | Best-effort statistical multiplexing | A circuit dedicates capacity for its lifetime.
? Where do end hosts normally enter the network? | The edge | The transit core | The application queue | Access networks connect end systems to the rest of the network.
? Why can packet delay vary on a shared link? | Queues grow and drain with competing traffic | Propagation speed doubles each time | Every packet reserves a fixed channel | Statistical sharing produces changing queue lengths.
### circuit-packet-switching | Circuit Switching vs Packet Switching
Imagine two friends, A and B, sending files through the same 10 Mb/s network link. How much can each send when one is idle? What happens when both send at once?
A link is the connection that carries data between two devices. A 10 Mb/s link can carry 10 megabits in one second. Circuit switching reserves some of that carrying capacity for each conversation. Packet switching divides data into small pieces called packets and lets senders take turns using the same link.
Start with A offering 8 Mb/s and B idle. With reserved lanes, A can send 5 Mb/s because B’s 5 Mb/s belongs to B. The shared link can send all 8 Mb/s. Then B starts offering 4 Mb/s. Together they offer 12 Mb/s to a link that can send 10 Mb/s. During one second at those rates, 10 megabits leave and 2 megabits are added to the queue, assuming it has space. When the senders stop, that queue drains.
Predictability depends on resource guarantees and traffic patterns. Packet-switched services can also use reservation or traffic management, while this example compares simple textbook cases.
@ trace | Compare a reserved lane with a shared link over three moments. | Event | Senders Offer | Reserved Lanes Deliver | Shared Link
A Sends Alone | A 8 Mb/s, B idle | A 5 Mb/s | 8 Mb/s delivered
B Starts Sending | A 8 + B 4 Mb/s | A 5 + B 4 Mb/s | 10 Mb/s leaves; queue grows by 2 Mb/s
Both Stop Sending | 0 Mb/s | Both lanes idle | Queued data drains
### topologies-edge-core | Network Topologies, Edge & Core
Three computers use one access switch and one router. A router link then carries their traffic into a provider network.
Topology describes how nodes and links connect. The edge includes end hosts and access, while the core forwards traffic among network regions.
A star gives each computer its own switch link. The switch becomes a common point of dependency. A routed mesh between core sites can provide alternate paths, at the cost of more links and routing complexity.
Distinguish the physical connection from the logical forwarding topology. Link aggregation, spanning tree, overlays, and routing policy can all change the paths traffic actually takes.
@ table | Failures in representative layouts | Layout | Failure | Likely Effect
Access star | One host cable | That host loses access
Access star | Shared switch | Attached hosts lose switching
Routed mesh | One transit link | Routing may use another path

## Layered Models & Metrics
? Which layer routes IP packets across networks? | Network | Application | Physical | IP is responsible for network-layer addressing and forwarding.
? What does a router normally do to the link-layer envelope? | Removes it and builds the next hop's envelope | Keeps the original Ethernet header forever | Makes it part of the application payload | Link framing is hop-local.
? What limits steady throughput on a path with links of 20 and 5 Mb/s? | The 5 Mb/s link, ignoring other bottlenecks | Their 25 Mb/s sum | Their 12.5 Mb/s average | The slowest required link bounds the path.
### osi-tcp-ip | OSI & TCP/IP Models
Sending an HTTPS request involves application messages, transport behavior, IP forwarding, and hardware signaling.
OSI names seven conceptual layers. The Internet model commonly groups responsibilities into application, transport, Internet, and link layers, with some teaching models splitting physical out separately.
Map named responsibilities instead of forcing an exact layer-by-layer match. An HTTP message is application data, TCP or QUIC supports transport, IP carries datagrams, and a link protocol sends frames to the next hop.
Implementations can blur conceptual boundaries. TLS is a practical security layer above transport in common arrangements, while QUIC integrates security and transport logic.
@ table | Useful mapping of protocol responsibilities | OSI Layers | Internet Stack | Example
Application, presentation, session | Application | HTTP and application data formats
Transport | Transport | TCP or UDP
Network | Internet | IPv4 or IPv6
Data link and physical | Link | Ethernet frames and signaling
### encapsulation | Encapsulation & Decapsulation
A client sends an HTTP request over TCP across two Ethernet links and one router.
Encapsulation wraps one layer's payload with the control information used by the next layer. Decapsulation reads and removes the corresponding envelope.
TCP adds ports and sequence information to the application bytes. IP adds end-to-end addressing. Ethernet frames the packet for the next link. The router removes the link frame, inspects the IP packet, decrements its hop limit or TTL, and frames it for the next link.
A tunnel may add an extra outer header. NAT and other middleboxes can intentionally change higher-layer information. The simple trace assumes ordinary routing.
@ trace | Follow HTTP bytes over a routed Ethernet path | Event | Transport | Network | Link Envelope
Host sends request | TCP ports | Client → server IP | Client MAC → router MAC
Router forwards | Same TCP segment | Destination unchanged, TTL −1 | Router MAC → next-hop MAC
Server receives | TCP delivers bytes | Destination IP matched | Final frame removed
### delay-loss-throughput | Delay, Loss & Throughput
A 1500-byte packet crosses a 10 Mb/s link and then a 5 Mb/s link. The second link may become a bottleneck under sustained traffic.
Delay includes processing, queueing, transmission, and propagation. Throughput measures delivered data per unit time. Loss occurs when packets are discarded or damaged beyond recovery.
Sending 12,000 bits takes 1.2 ms on the first link and 2.4 ms on the second. Add propagation and queue wait separately. Long-run pipeline throughput cannot exceed 5 Mb/s before additional bottlenecks and protocol overhead.
Do not confuse time to place all bits on a link with time for signals to travel. A long fiber span can have high propagation delay despite a very high link rate.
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
A link receiver needs to know where a frame ends and whether the received bits match a valid frame.
Framing establishes a transmission unit. Error-detection codes attach redundant information so a receiver can reject many corrupted frames.
An even-parity example appends a bit so the number of ones is even. A checksum combines words under a specified arithmetic rule. A CRC treats bits as polynomial coefficients and computes a remainder chosen to detect useful classes of errors.
Detection depends on the code and error pattern. These link checks generally model accidental errors and differ from cryptographic authentication.
@ table | Even-parity example using payload 1011 | Received Pattern | Number of Ones | Check
10111 | 4 | Pass
10011 | 3 | Reject
10001 | 2 | Pass despite two flips
### mac-addressing-media-access | MAC Addresses, CSMA/CD & CSMA/CA
Two stations share a Wi-Fi channel. Both can hear it go idle and may try to send at nearly the same time.
A MAC address identifies a link-layer interface within its forwarding domain. Media access rules govern who may attempt to use a shared link.
Classic half-duplex Ethernet detected collisions and backed off. Modern switched full-duplex Ethernet does not use that collision-detection process. Wi-Fi uses carrier sensing and randomized backoff, and acknowledgement can indicate a failed unicast delivery.
Two hidden stations can each hear the receiver without hearing one another. Shared-medium behavior depends on real contention, channel conditions, and the access mechanism.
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
Host A sends a frame to B. The switch starts with an empty forwarding table.
An Ethernet switch learns source MAC addresses on ingress ports and uses destination MAC addresses to select egress ports.
On A's first frame the switch records A → port 1. B's destination is unknown, so it floods eligible ports except ingress. B's reply teaches B → port 2 and can be forwarded directly to port 1.
Entries age and can change when a host moves. Broadcast and some multicast traffic have different forwarding rules, and each VLAN has its own relevant forwarding domain.
@ trace | A and B exchange frames on ports 1 and 2 | Event | Learned A | Learned B | Decision
A sends to B | port 1 | Unknown | Flood eligible ports
B replies to A | port 1 | port 2 | Forward to port 1
A sends again | port 1 | port 2 | Forward to port 2
### vlans | VLANs & Broadcast Domains
A switch carries office PCs in VLAN 10 and lab devices in VLAN 20. A broadcast in the office should stay in the office domain.
A VLAN creates a distinct Layer 2 forwarding domain. An access port typically associates untagged traffic with one VLAN, while a trunk can carry several VLANs using tags.
A frame entering an office access port is classified into VLAN 10. The switch floods only eligible VLAN 10 ports, adding a tag when required on the trunk. Traffic between the VLANs needs a Layer 3 forwarding decision.
VLANs separate broadcast domains. Inter-VLAN policy still depends on router, switch, or firewall configuration, and trunk settings must agree at both ends.
@ trace | VLAN 10 broadcast reaches a second switch | Event | Access Port | Trunk | Lab VLAN 20
Office frame received | Untagged → VLAN 10 | Queued | No copy
Switch sends over trunk | Classified VLAN 10 | Tag 10 | No copy
Peer switch forwards | Sends on VLAN 10 ports | Tag read at ingress | No copy
### arp | ARP Address Resolution
Host 192.0.2.12 wants to send to the local gateway 192.0.2.1 and has no cached MAC address.
ARP resolves a local IPv4 next-hop address to a link-layer address on compatible networks. The host typically broadcasts a request and learns from the reply.
The host checks its routing table to choose a next hop. It sends an ARP request asking about 192.0.2.1. The gateway replies with its address, and the host places the pending IP packet in an Ethernet frame addressed to that gateway MAC.
IPv6 uses Neighbor Discovery instead of ARP. ARP provides a mapping on the local link and does not resolve a name or a remote TCP port.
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
A router has 192.0.2.0/24 and 192.0.2.128/25. The packet destination is 192.0.2.140.
IPv4 addresses are 32 bits. CIDR notation gives a network prefix and its length. Forwarding commonly uses longest-prefix matching among applicable routes.
Both prefixes match the address, but /25 is more specific and selects the upper half of the /24. The routing entry identifies a next hop or outgoing interface.
Prefix length is a property of the routing decision. Hosts still need a routing table and a link-layer next-hop resolution mechanism.
! Read an IPv4 Header | Source and destination fields each hold 32-bit addresses. The Internet Header Length locates the transport payload, Total Length includes the IP header and payload, and the Protocol field identifies the next protocol, such as TCP. A forwarding router decreases TTL and updates the IPv4 header checksum. The destination address is normally preserved on the route.
@ table | Match destination 192.0.2.140 | Prefix | Matches? | Selection
192.0.2.0/24 | Yes | Less specific
192.0.2.128/25 | Yes | Chosen
192.0.2.0/25 | No | Excluded
### subnetting-vlsm | Subnetting & VLSM
Split 192.0.2.0/24 among networks needing 60, 28, and 12 host addresses.
Subnetting divides an address block into prefixes. Variable-length subnet masks let differently sized subnets coexist within the parent block.
Allocate the largest block first on a valid boundary. A /26 supplies 64 addresses, then a /27 supplies 32, and a /28 supplies 16. Place the next network at the next aligned start to avoid overlap.
The conventional host counts shown reserve network and broadcast addresses. Point-to-point /31 and individual /32 routes have special semantics.
@ table | One VLSM layout from 192.0.2.0/24 | Need | Prefix | Conventional Host Range
60 | 192.0.2.0/26 | .1–.62
28 | 192.0.2.64/27 | .65–.94
12 | 192.0.2.96/28 | .97–.110
### ipv6-nat | IPv6 & Address Translation
Two IPv4 laptops use the same public router address to reach a web server. Compare that translation with normal IPv6 routing.
IPv6 uses 128-bit addresses. IPv4 NAT rewrites addresses and, with port translation, can multiplex flows onto one external address.
The NAT device allocates a port for each translated connection and records the mapping. A return packet to public port 51001 goes back to the internal address and original port recorded for that flow.
IPv6 can provide globally routed addresses without this address-sharing requirement. Firewall policy controls allowed traffic independently. NAT behavior varies by device and protocol.
! IPv6 on the Wire | An IPv6 packet has a fixed 40-byte base header with 128-bit addresses, a Next Header field, and a Hop Limit. Optional extension headers form a chain. IPv6 routers forward on the destination prefix and do not fragment forwarded packets. Neighbor Discovery resolves the link-layer next hop on the local network.
@ trace | Two internal flows use one public IP | Event | Internal Source | Public Mapping | Return Target
A connects | 10.0.0.2:40000 | 198.51.100.4:51001 | A:40000
B connects | 10.0.0.3:40000 | 198.51.100.4:51002 | B:40000
Reply to 51001 | — | Existing mapping | 10.0.0.2:40000

## Routing
? What does a link-state router compute from its topology view? | Shortest paths according to link metrics | TCP receive windows | Ethernet parity bits | It runs a shortest-path procedure such as Dijkstra.
? What is exchanged in basic distance-vector routing? | Estimates of destination costs | Flooded link-state advertisements for every edge | Only local interface MAC addresses | Neighbors advertise what they believe destinations cost.
? Why might BGP choose a longer AS path? | Local routing policy can have higher priority | It is required to maximize path length | Routers know every inter-AS link cost | BGP route decisions are policy-driven.
### link-state-routing | Link-State Routing & Dijkstra
A router sees A–B cost 1, A–C cost 5, and B–C cost 2. It can reach C more cheaply through B.
Link-state routing distributes information about local links so routers can build a topology view and calculate routes.
From A, initialize B=1 and C=5. Settle B first, then relax B→C and lower C to 3. The next-hop entry from A to C is B. Convergence requires routers to receive and process link-state changes.
Dijkstra assumes nonnegative weights. Routing protocols choose metrics and may install multiple equally good next hops. Forwarding uses the resulting table, not a fresh shortest-path computation per packet.
@ trace | Compute A's route to C | Event | Settled | Cost B | Cost C
Read A's links | A | 1 | 5 via direct
Relax B's link to C | A, B | 1 | 3 via B
Settle C | A, B, C | 1 | 3 installed
### distance-vector | Distance Vector & Bellman–Ford
A can send directly to C at cost 6. Its neighbor B advertises a path to C costing 2, and the A–B link costs 1.
Distance-vector protocols update a destination estimate from local link costs plus neighbors' reported estimates.
A compares direct cost 6 with 1 + 2 and selects B at cost 3. If B withdraws its route, A reevaluates using other advertisements or its direct link.
Distributed updates can briefly disagree. Count-to-infinity and loops motivate route poisoning, split horizon, hold-downs, or other protocol-specific safeguards.
@ trace | Destination C as seen by router A | Event | Direct Cost | Estimate Via B | A Chooses
Initial local route | 6 | Unknown | C at 6
B advertises 2 | 6 | 3 | B at 3
B withdraws | 6 | Unavailable | C at 6
### bgp | BGP & Autonomous Systems
A network learns a prefix through a customer and a provider. It may prefer the customer route despite a longer AS path.
An autonomous system applies a common routing policy. BGP exchanges prefix reachability and attributes among systems and distributes selected routes inside an AS.
A route carries attributes such as AS_PATH and local preference configured by the receiving network. AS_PATH helps detect loops and can inform route choice. An AS can prefer a customer route because its business policy values that path.
BGP is a reachability and policy protocol. An AS path omits many internal forwarding details, so it does not directly determine latency.
@ table | Two eligible paths for the same prefix | Path | AS_PATH Length | Local Preference
Customer route | 3 | 200, preferred in this policy
Provider route | 2 | 100

# Transport Layer
## UDP & TCP Basics
? What do transport ports help identify? | Application endpoints on a host | Physical ports on each router | IP prefix sizes | Ports let the host direct payloads to the right socket.
? Does a UDP send guarantee the datagram arrives? | No, reliability is up to the application if needed | Yes, via a built-in acknowledgment | Yes, if the port is under 1024 | UDP has no built-in retransmission.
? With initial TCP sequence 100 and a SYN, what acknowledgment covers the SYN? | 101 | 100 | 102 | SYN consumes one sequence number.
### ports-demultiplexing | Ports & Socket Demultiplexing
A server receives two TCP connections on port 443 from the same client IP, with source ports 50010 and 50011.
A transport port names an endpoint within a transport protocol. Demultiplexing uses protocol and addressing information to deliver incoming segments to the appropriate socket.
The listening socket accepts new connections to the local address and port. Established TCP connections can share a local port because the remote IP and remote port help distinguish the connection tuple.
Port numbers are protocol-specific. A UDP socket using 443 and a TCP listener using 443 can coexist because the IP transport protocol separates them.
@ table | Two flows reaching the same HTTPS listener | Source | Destination | Socket
192.0.2.4:50010 | 198.51.100.8:443 | Established A
192.0.2.4:50011 | 198.51.100.8:443 | Established B
### udp | UDP Header & Use Cases
A game sends frequent position updates. A newer position can be more useful than an old datagram delivered late.
UDP delivers datagrams with a small header containing source port, destination port, length, and checksum. It supplies no built-in connection establishment or delivery ordering.
A receiver can get one datagram, lose the next, and still act on the following one. Applications can implement their own recovery or simply replace stale state. QUIC uses UDP datagrams but adds its own transport guarantees.
UDP still participates in network congestion. Applications using it need suitable sending behavior and can face fragmentation or MTU limits for large datagrams.
@ table | UDP header fields in a 12-byte payload example | Field | Value | Purpose
Source port | 50000 | Reply endpoint
Destination port | 9000 | Receiving endpoint
Length | 20 bytes | Header plus payload
Checksum | Computed value | Detects corruption according to rules
### tcp-handshake | TCP Handshake, Reliability & Teardown
A client chooses sequence 100 and a server chooses 700. Watch each side acknowledge the other's initial sequence number.
TCP gives applications an ordered, reliable byte stream across a connection. Its handshake synchronizes sequence spaces and negotiates options.
The client sends SYN 100. The server sends SYN 700 and ACK 101. The client acknowledges 701. Data acknowledgments describe the next byte expected, and the sender can retransmit missing data. A FIN closes one direction and consumes sequence space.
TCP transports bytes, so application message boundaries require framing above it. A peer can finish sending in one direction while still receiving traffic in the other.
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
A receiver advertises 3,000 bytes available. The sender has 2,000 bytes outstanding, leaving 1,000 bytes of room under that window.
A sliding window tracks the sequence range a sender may have outstanding. Receiver-advertised flow control constrains sending to protect receiver capacity.
If the sender receives an ACK for the initial 1,000 bytes and the advertised window remains 3,000, the window advances. There is now room for up to 2,000 more bytes under flow control.
Congestion control can impose a tighter bound. Real senders also account for bytes in flight, ACK timing, and zero-window handling.
@ trace | Window size remains 3,000 bytes | Event | Outstanding | Receiver Window | Room
Send initial 2,000 | 2,000 | 3,000 | 1,000
ACK first 1,000 | 1,000 | 3,000 | 2,000
Send two 1,000-byte chunks | 3,000 | 3,000 | 0
### tcp-congestion-control | Slow Start, AIMD & Fast Retransmit
A sender starts with a small congestion window and grows it as acknowledgments arrive. Repeated duplicate ACKs give evidence of a missing segment.
Congestion control adjusts a sender's flight allowance to network feedback. Classical models use slow start, additive increase with multiplicative decrease, and fast retransmit.
During slow start, acknowledgments can roughly double the congestion window per round trip. Congestion avoidance grows more slowly. In classic TCP models, duplicate ACK evidence can trigger an early retransmission and a reduced window.
These are teaching dynamics, and modern algorithms differ. Receiver-advertised flow control and congestion control apply simultaneously.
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
A browser asks for www.example.test. A recursive resolver can answer from cache or follow referrals toward an authoritative answer.
DNS maps hierarchical names to records. A recursive request asks a resolver to obtain an answer, while iterative queries can return referrals to other servers.
With an empty cache, a resolver asks the root, then the top-level domain server, and finally the authoritative server for the domain. It caches records for their applicable TTLs and returns the collected answer to its client.
Real resolution can include aliases, negative results, and DNSSEC validation. The name in this example is illustrative, and DNS resolution is separate from connecting to the chosen IP address.
@ trace | An illustrative cold DNS lookup | Event | Query Target | Response
Stub asks resolver | Recursive resolver | Cache miss
Resolver starts hierarchy | Root | TLD referral
Resolver follows referral | TLD server | Authoritative referral
Resolver requests record | Authoritative server | Address record
### http-versions | HTTP/1.1, HTTP/2 & HTTP/3
Loading HTML, CSS, and an image creates several requests. The HTTP version affects how their response data can share a connection.
HTTP defines request and response semantics. HTTP/1.1 uses textual message framing, HTTP/2 multiplexes binary streams over a connection, and HTTP/3 carries streams over QUIC.
HTTP/2 can interleave frames from independent responses, but TCP still has a single ordered byte stream. QUIC supplies separate stream delivery, so a gap in one stream can leave other streams able to deliver already received data.
Connection-wide congestion control still couples streams. Server, browser, network path, and protocol negotiation determine which version is actually used.
@ table | Concurrent requests on one connection | Version | Multiplexing | Loss Implication
HTTP/1.1 | Ordered message responses or additional connections | Limited concurrency per connection
HTTP/2 | Binary streams over TCP | A TCP gap can hold later bytes
HTTP/3 | Streams over QUIC | Loss can hold one stream without its sequence gap blocking other streams

## Security & Edge
? What does HTTPS authenticate by default when correctly verified? | The server identity for the requested name | Every file stored by the server | All other users of the application | The client checks the certificate and handshake proof.
? Which load-balancer layer can route by an HTTP path? | Layer 7 | Layer 2 only | Layer 4 without parsing HTTP | Path routing requires application-layer information.
? Why can a CDN reduce repeated origin reads? | An eligible cached edge copy can serve the response | Every request must bypass the edge | DNS rewrites the content body | Cache hits serve content near the client.
### tls-https | TLS 1.3 & HTTPS
Your browser connects to a site and wants to know that it is talking to the right server before sending an HTTP request.
TLS establishes authenticated protected communication. HTTPS uses HTTP over TLS or an HTTP transport that incorporates TLS as specified.
In a typical full TLS 1.3 handshake, the client offers parameters, the server selects compatible parameters, and both establish shared traffic keys using standardized mechanisms. The server presents its certificate and proof of possession, and the client verifies the intended name and certificate chain. Finished messages validate the handshake transcript before normal application exchange.
TLS protects transport contents and integrity in transit. Application permissions and server-side handling remain separate. Resumption and client authentication add other paths.
@ trace | Typical full authenticated handshake | Event | Browser | Server | Data State
ClientHello | Offers supported parameters | Selects parameters | Negotiating
Server handshake flight | Verifies identity and handshake | Sends certificate and proof | Handshake protection
Finished exchange | Confirms transcript | Confirms transcript | Application keys ready
HTTP request | Sends protected HTTP | Reads authenticated transport data | Protected in transit
### firewalls-load-balancers-cdn | Firewalls, Load Balancers & CDNs
A user requests /images/logo.png. The nearby edge can satisfy a cache hit. A miss may continue to a load-balanced origin.
A firewall applies traffic policy. A load balancer selects backend instances. A CDN places copies or proxy capacity near clients.
A Layer 4 load balancer can use transport tuples, while a Layer 7 proxy can apply host or path rules. A CDN can serve eligible cached content and forward misses to an origin that may sit behind another proxy.
These functions can coexist in one product. Cache keys, freshness, and user-specific content rules determine whether two requests may safely share an edge response.
! Where Each Decision Happens | For a request to /images/logo.png, a stateful firewall can allow an incoming TCP connection on port 443 and track the connection state. An L4 balancer can choose a backend using addresses and ports. An L7 reverse proxy can choose the image service using the HTTP path after it has access to the request. A CDN edge can serve a cached copy before a request reaches the origin.
@ trace | First and second request for a cacheable logo | Event | Edge Cache | Origin | Result
First request | Miss | Backend serves image | Edge stores eligible response
Second request | Hit | Unused | Edge returns image
After expiry | Stale | Conditional refresh if supported | Edge updates response
`)
