import { Meter, Note, Strip, Tree, Units, type Scenes } from './parts'

export const networks: Scenes = {
  encapsulation: (i,e) => <>
    <div className="packet-shell">{e.rows[i][3]}
      <div className="packet-shell">IP · client → server
        <div className="packet-shell">TCP · port 443
          <strong>Application bytes</strong>
        </div>
      </div>
    </div>
    <Note>{['The first frame targets the local router.', 'The router replaces the outer frame and reduces the IP time to live.', 'The receiver removes each header and delivers the bytes.'][i]}</Note>
  </>,
  'mac-addressing-media-access': (i) => <>
    <Meter label="A · backoff slots" value={[2,0,0,0][i]} max={4} />
    <Meter label="B · backoff slots" value={[4,2,2,0][i]} max={4} />
    <Strip label="Channel" items={['Idle','A sends','ACK received','B sends']} focus={[i]} />
    <Note>{i===1?'B freezes with two slots left while A transmits.':'Only an idle channel allows the waiting counter to decrease.'}</Note>
  </>,
  'mac-learning': (i) => <>
    <Tree root={i===1?'From B on port 2':'From A on port 1'} branches={i===0?['Port 2 · B','Port 3 · flood']:i===1?['Port 1 · A','Port 3 · skip']:['Port 2 · B','Port 3 · skip']} focus={i===0?-1:0} />
    <Strip label="Learned from source addresses" items={['A → 1',i?'B → 2':'B unknown']} focus={i<2?[i]:[]} />
  </>,
  vlans: (i) => <>
    <Strip label="Office · VLAN 10" items={['Access port','Tagged trunk','Peer office']} links focus={[i]} />
    <Strip label="Lab · VLAN 20" items={['No broadcast copy']} muted={[0]} />
    <Note>{['Access port receives untagged frame and assigns it to VLAN 10.', 'Trunk adds 802.1Q tag 10 so the second switch keeps VLANs separate.', 'Peer switch strips the tag and forwards only to VLAN 10 ports; Lab VLAN 20 sees nothing.'][i]}</Note>
  </>,
  arp: (i) => <>
    {i===0?<Tree root="Who has 192.0.2.1?" branches={['Gateway .1','Other LAN hosts']} focus={0} />:
      <Strip label={i===1?'ARP reply':'Unicast data frame'} items={i===1?['Gateway .1','Host .12']:['Host .12','Gateway MAC']} links focus={[1]} />}
    <Note>{['The request reaches every eligible LAN port.', 'Cache the reply linking .1 to its MAC address.', 'The frame targets the gateway. The IP packet still names the remote destination.'][i]}</Note>
  </>,
  'ipv6-nat': (i) => <>
    <Strip label="Translation A" items={i===2?['Public :51001','10.0.0.2:40000']:['10.0.0.2:40000','Public :51001']} links focus={i===1?[]:[1]} />
    <Strip label="Translation B" items={['10.0.0.3:40000','Public :51002']} links muted={i===0?[0,1]:[]} focus={i===1?[1]:[]} />
    <Note>The two hosts share 198.51.100.4. Port 51001 identifies A on the return path.</Note>
  </>,
  'link-state-routing': (i) => <>
    <Meter label="A → C · direct" value={5} max={5} />
    <Strip label="Through B" items={['A','1','B',i?'2':'?', 'C']} links focus={i===0?[2]:[4]} />
    <Note>{i===0?'B is nearest, so inspect its edges first.':'A → B → C costs 1 + 2 = 3. The first hop is B.'}</Note>
  </>,
  'distance-vector': (i) => <>
    <Tree root="A chooses a route to C" branches={['Direct · 6',['Via B · unknown','Via B · 1 + 2','Via B · withdrawn'][i]]} focus={i===1?1:0}/>
    <Note>{i===1?'B advertises 2. Adding the local cost gives 3.':'A uses the direct link because B offers no usable route.'}</Note>
  </>,
  'sliding-window': (i) => <>
    <Units label="Each block represents 1,000 bytes" values={[['Sent','Sent','Free'],['Sent','Free','Free'],['Sent','Sent','Sent']][i]} empty={[[2],[1,2],[]][i]} focus={i===2?[1,2]:[]} />
    <Note>{['Two blocks await acknowledgments.', 'Acknowledging one block opens another slot.', 'Two new blocks fill the window. Wait for more acknowledgments.'][i]}</Note>
  </>,
  'tls-https': (i) => <>
    <Strip label={['Offer parameters','Certificate and proof','Confirm handshake','Protected HTTP'][i]}
      items={i===1?['Server','Browser']:['Browser','Server']} links focus={[1]} />
    <Units label="Checks completed in this example" values={['Offer','Identity','Finished','HTTP']} focus={[i]} empty={[0,1,2,3].filter(k=>k>i)} />
    <Note>{i===2?'Both peers verify Finished messages before ordinary application traffic.':'This example uses a full handshake without early data.'}</Note>
  </>,
  'firewalls-load-balancers-cdn': (i) => <>
    <Strip label="GET /images/logo.png" items={['Browser','Edge',i===1?'Origin skipped':'Origin']} links={i!==1} muted={i===1?[2]:[]} focus={[i===1?1:2]} />
    <Note>{['The first response populates the edge cache.', 'A fresh copy satisfies this request at the edge.', 'The stale copy needs validation or replacement at the origin.'][i]}</Note>
  </>,
}
