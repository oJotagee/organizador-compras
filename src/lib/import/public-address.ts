import { BlockList, isIPv4, isIPv6 } from 'node:net'

const reserved = new BlockList()

const RESERVED_V4: [string, number][] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
]

const RESERVED_V6: [string, number][] = [
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20],
]

for (const [address, prefix] of RESERVED_V4) reserved.addSubnet(address, prefix, 'ipv4')

for (const [address, prefix] of RESERVED_V6) reserved.addSubnet(address, prefix, 'ipv6')

export function isPublicAddress(ip: string) {
  if (isIPv4(ip)) return !reserved.check(ip, 'ipv4')

  return isIPv6(ip) && /^[23][0-9a-f]{3}:/i.test(ip) && !reserved.check(ip, 'ipv6')
}
