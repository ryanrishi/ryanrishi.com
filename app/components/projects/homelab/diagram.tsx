import { ReactNode } from 'react'
import { IconType } from 'react-icons'
import { BsHddNetwork } from 'react-icons/bs'
import { FiBox, FiGlobe, FiHardDrive } from 'react-icons/fi'
import {
  SiCloudflare,
  SiFlux,
  SiGithub,
  SiGrafana,
  SiHomeassistant,
  SiIntel,
  SiKubernetes,
  SiLenovo,
  SiPihole,
  SiPlex,
  SiPrometheus,
  SiSynology,
  SiTraefikproxy,
  SiUbiquiti,
  SiVerizon,
} from 'react-icons/si'

const hosts = [
  { x: 42, Icon: SiIntel, title: 'Intel NUC', sub: '32 GB', vms: ['k3s-server', 'k3s-agent', 'k3s-agent · iGPU'] },
  { x: 220, Icon: SiLenovo, title: 'Lenovo M920q', sub: '16 GB', vms: ['k3s-server', 'k3s-agent'] },
  { x: 398, Icon: SiIntel, title: 'Intel NUC', sub: '32 GB', vms: ['k3s-server', 'k3s-agent', 'k3s-agent · iGPU'] },
]

const workloads: { label: string, items: [IconType, string][] }[] = [
  { label: 'Network', items: [[SiPihole, 'Pi-hole'], [SiTraefikproxy, 'Traefik'], [FiBox, 'MetalLB'], [FiBox, 'kube-vip'], [SiCloudflare, 'cloudflared']] },
  { label: 'Home', items: [[SiHomeassistant, 'Home Assistant'], [FiBox, 'camping bot'], [FiBox, 'email organizer'], [FiBox, 'ddclient']] },
  { label: 'Media', items: [[SiPlex, 'Plex'], [FiBox, 'library tools']] },
  { label: 'Observability', items: [[SiPrometheus, 'Prometheus'], [SiGrafana, 'Grafana'], [FiBox, 'Loki'], [FiBox, 'Alloy'], [FiBox, 'Alertmanager']] },
  { label: 'Platform', items: [[SiFlux, 'Flux'], [FiBox, 'SOPS'], [FiBox, 'Longhorn'], [FiBox, 'system-upgrade'], [SiIntel, 'GPU plugin']] },
]

const description = [
  'GitHub holds the configuration, and Cloudflare provides DNS and a tunnel. An offsite NAS holds backups.',
  'Default VLAN, 192.168.0.0/24: laptops, phones, iPad.',
  'IoT VLAN, 192.168.2.0/24: Hue, Sonos, smart lights.',
  'Homelab VLAN, 192.168.4.0/24: an unmanaged TP-Link switch connects the Proxmox hosts and a Synology DS218+ NAS for media and backups.',
  ...hosts.map(({ title, sub, vms }) => `${title}, ${sub}: ${vms.join(', ')}.`),
  'k3s cluster, 3 servers and 5 agents, deployed by Flux from Git.',
  ...workloads.map(({ label, items }) => `${label}: ${items.map(([, name]) => name).join(', ')}.`),
].join(' ')

const titleClass ='fill-slate-900 text-[12.5px] font-medium dark:fill-slate-100'
const subClass = 'fill-slate-500 font-mono text-[10.5px] dark:fill-slate-400'
const iconClass = 'text-slate-700 dark:text-slate-300'

const pillWidth = (label: string) => label.length * 6.3 + 14

function Line({ d, dashed = false }: { d: string, dashed?: boolean }) {
  return (
    <path
      d={d}
      fill="none"
      strokeWidth={1.25}
      strokeDasharray={dashed ? '4 4' : undefined}
      className="stroke-slate-400 dark:stroke-slate-500"
    />
  )
}

function Pill({ x, y, w, label }: { x: number, y: number, w?: number, label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w ?? pillWidth(label)} height={18} rx={4} className="fill-slate-100 dark:fill-slate-800" />
      <text x={x + 7} y={y + 12.5} className="fill-slate-600 font-mono text-[10.5px] dark:fill-slate-300">{label}</text>
    </g>
  )
}

function Pills({ x, y, labels }: { x: number, y: number, labels: string[] }) {
  const offsets = labels.map((_, i) => labels.slice(0, i).reduce((sum, l) => sum + pillWidth(l) + 6, 0))
  return <>{labels.map((label, i) => <Pill key={label} x={x + offsets[i]} y={y} label={label} />)}</>
}

function Node({ x, y, w, h = 44, Icon, title, sub, accent = false, children }: {
  x: number, y: number, w: number, h?: number, Icon?: IconType, title: string, sub?: string, accent?: boolean, children?: ReactNode
}) {
  const tall = h > 52
  const titleY = tall ? y + 22 : y + h / 2 + (sub ? -2 : 4)
  const textX = Icon ? x + 38 : x + 12

  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx={8}
        strokeWidth={accent ? 1.5 : 1}
        className={`fill-white dark:fill-slate-900 ${accent ? 'stroke-valencia-500' : 'stroke-slate-300 dark:stroke-slate-700'}`}
      />
      {Icon && <Icon x={x + 12} y={tall ? y + 13 : y + (h - 18) / 2} size={18} className={iconClass} aria-hidden />}
      <text x={textX} y={titleY} className={titleClass}>{title}</text>
      {sub && <text x={textX} y={titleY + 14} className={subClass}>{sub}</text>}
      {children}
    </g>
  )
}

function Zone({ x, y, w, h, label, detail, accent = false, labelAt = 'top', labelX = x + 12, children }: {
  x: number, y: number, w: number, h: number, label: string, detail?: string, accent?: boolean, labelAt?: 'top' | 'bottom', labelX?: number, children?: ReactNode
}) {
  const labelY = labelAt === 'top' ? y + 18 : y + h - 10

  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx={10}
        strokeDasharray="5 4"
        className={accent ? 'fill-valencia-50/40 stroke-valencia-400 dark:fill-valencia-900/20 dark:stroke-valencia-600' : 'fill-none stroke-slate-300 dark:stroke-slate-600'}
      />
      <text x={labelX} y={labelY} className="fill-slate-600 font-mono text-[10.5px] uppercase tracking-wide dark:fill-slate-300">{label}</text>
      {detail && <text x={x + w - 12} y={labelY} textAnchor="end" className={subClass}>{detail}</text>}
      {children}
    </g>
  )
}

function Workloads({ x, y }: { x: number, y: number }) {
  return (
    <>
      {workloads.map(({ label, items }, col) => (
        <g key={label}>
          <text x={x + col * 136} y={y} className="fill-slate-500 font-mono text-[10px] uppercase tracking-wide dark:fill-slate-400">{label}</text>
          {items.map(([Icon, name], row) => (
            <g key={name}>
              <Icon x={x + col * 136} y={y + 12 + row * 19} size={12} className={iconClass} aria-hidden />
              <text x={x + col * 136 + 18} y={y + 22 + row * 19} className="fill-slate-700 text-[11.5px] dark:fill-slate-300">{name}</text>
            </g>
          ))}
        </g>
      ))}
    </>
  )
}

export default function HomelabDiagram() {
  return (
    <figure className="not-prose my-10">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 760 836"
          role="img"
          aria-labelledby="homelab-diagram-title"
          aria-describedby="homelab-diagram-desc"
          className="h-auto w-full min-w-[680px]"
        >
          <title id="homelab-diagram-title">
            Network diagram: the internet connects through a Verizon Fios gateway to a UniFi Dream Machine, which serves default, IoT, and homelab VLANs. The homelab VLAN holds a three-node Proxmox cluster and a Synology NAS, and the Proxmox VMs form a k3s cluster.
          </title>
          <desc id="homelab-diagram-desc">{description}</desc>

          <Line d="M232 30 H300" dashed />
          <Line d="M460 38 H544" dashed />
          <Line d="M216 114 H258 V50 H300" dashed />
          <Line d="M380 60 V92" />
          <Line d="M380 136 V168" />
          <Line d="M280 194 H236" />
          <Line d="M480 194 H524" />
          <Line d="M380 220 V284" />

          <Node x={16} y={16} w={216} Icon={SiGithub} title="ryanrishi/homelab" sub="Terraform · Ansible · Flux" />
          <Node x={300} y={16} w={160} Icon={FiGlobe} title="Internet" />
          <Node x={544} y={16} w={200} Icon={SiCloudflare} title="Cloudflare" sub="DNS · Tunnel" />
          <Node x={16} y={92} w={200} Icon={FiHardDrive} title="Offsite NAS" sub="backups" />
          <Node x={300} y={92} w={160} Icon={SiVerizon} title="Verizon Fios" sub="gateway · NAT" />
          <Node x={280} y={168} w={200} h={52} Icon={SiUbiquiti} title="UniFi Dream Machine" sub="firewall · VLANs" accent />

          <Zone x={16} y={160} w={220} h={68} label="Default VLAN" detail="192.168.0.0/24">
            <Pills x={28} y={194} labels={['laptops', 'phones', 'iPad']} />
          </Zone>
          <Zone x={524} y={160} w={220} h={68} label="IoT VLAN" detail="192.168.2.0/24">
            <Pills x={536} y={194} labels={['Hue', 'Sonos', 'smart lights']} />
          </Zone>

          <Zone x={16} y={252} w={728} h={538} label="Homelab VLAN" detail="192.168.4.0/24" accent>
            <Line d="M380 324 V346 M126 346 H658 M126 346 V372 M304 346 V372 M482 346 V372 M658 346 V372" />
            <Line d="M126 522 V580 M304 522 V580 M482 522 V580 M658 522 V580" />
            <text x={666} y={556} className={subClass}>NFS</text>

            <Node x={300} y={284} w={160} h={40} Icon={BsHddNetwork} title="TP-Link switch" sub="unmanaged" />

            <Zone x={32} y={360} w={540} h={196} label="Proxmox VE cluster" labelAt="bottom" labelX={150} />
            {hosts.map(({ x, Icon, title, sub, vms }) => (
              <Node key={x} x={x} y={372} w={168} h={150} Icon={Icon} title={title} sub={sub}>
                {vms.map((vm, i) => <Pill key={i} x={x + 10} y={424 + i * 24} w={148} label={vm} />)}
              </Node>
            ))}

            <Node x={588} y={372} w={140} h={150} Icon={SiSynology} title="Synology" sub="DS218+ · NAS">
              <Pill x={598} y={424} w={120} label="media" />
              <Pill x={598} y={448} w={120} label="backups" />
            </Node>

            <Node x={32} y={580} w={696} h={190} Icon={SiKubernetes} title="k3s cluster" sub="3 servers · 5 agents" accent>
              <text x={712} y={602} textAnchor="end" className={subClass}>deployed by Flux from Git</text>
              <path d="M48 632 H712" strokeWidth={1} className="stroke-slate-200 dark:stroke-slate-700" />
              <Workloads x={48} y={654} />
            </Node>
          </Zone>

          <Line d="M24 814 H52" />
          <text x={60} y={818} className={subClass}>Ethernet</text>
          <Line d="M136 814 H164" dashed />
          <text x={172} y={818} className={subClass}>over the internet</text>
        </svg>
      </div>
    </figure>
  )
}
