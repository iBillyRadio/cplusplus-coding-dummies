import { useEffect, useState } from 'react';
import { exams } from '../data/certs/exams';
import type { ExamContent, ExamId, Q } from '../data/certs/types';

const have = new Map<ExamId, ExamContent>();
/** the texts of one exam, loaded when somebody opens it */
export const useExam = (id: ExamId): ExamContent | 'error' | null => {
  const [got, setGot] = useState<{ id: ExamId; c: ExamContent | 'error' } | null>(null);
  useEffect(() => {
    if (have.has(id)) return;
    let on = true;
    exams.find(e => e.id === id)!.load().then(m => { have.set(id, m.default); if (on) setGot({ id, c: m.default }); }, () => { if (on) setGot({ id, c: 'error' }); });
    return () => { on = false; };
  }, [id]);
  return have.get(id) ?? (got?.id === id ? got.c : null);
};

/** mixes, always the same way for one seed */
const luck = (s: string) => { let h = 7; for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; };
export const mix = <T>(list: T[], seed: string): T[] => list.map((x, i) => [luck(seed + '|' + i), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);

export interface Asked { id: string; code: string; domain: number; q: Q }
export const questions = (exam: ExamId, c: ExamContent): Asked[] =>
  c.domains.flatMap(d => d.lessons.flatMap(l => l.qs.map((q, i) => ({ id: `${exam}/${l.code}#${i}`, code: l.code, domain: d.n, q }))));

/** as many questions from every domain as the real exam has, first those that were not in the last test, spread over all lessons */
export const draw = (all: Asked[], c: ExamContent, n: number, seed: string, last: string[]): Asked[] => {
  const share = c.domains.map(d => ({ d: d.n, x: (n * d.weight) / 100, k: Math.floor((n * d.weight) / 100) }));
  let rest = n - share.reduce((s, x) => s + x.k, 0);
  for (const s of [...share].sort((a, b) => b.x - b.k - (a.x - a.k))) if (rest-- > 0) s.k++;
  const old = new Set(last);
  const got = share.flatMap(({ d, k }) => {
    const turn = new Map<string, number>();
    return mix(all.filter(a => a.domain === d), seed + d).sort((a, b) => +old.has(a.id) - +old.has(b.id))
      .map(a => { const t = turn.get(a.code) ?? 0; turn.set(a.code, t + 1); return { a, t }; }).sort((a, b) => a.t - b.t).slice(0, k).map(x => x.a);
  });
  return mix(got, seed);
};

export const ports: [name: string, port: string, plain: string][] = [
  ['FTP', '20/21', 'sends files, readable for everybody on the way'], ['SSH', '22', 'remote command line, encrypted'], ['SFTP', '22', 'sends files through SSH, encrypted'],
  ['Telnet', '23', 'remote command line, NOT encrypted'], ['SMTP', '25', 'mail from server to server'], ['DNS', '53', 'turns names into addresses'], ['DHCP', '67/68', 'gives out addresses'],
  ['TFTP', '69', 'very simple file copy, no sign-in'], ['HTTP', '80', 'web page, not encrypted'], ['POP3', '110', 'fetches mail'], ['NTP', '123', 'sets the clock'],
  ['NetBIOS', '137-139', 'old Windows names and shares'], ['IMAP', '143', 'reads mail that stays on the server'], ['SNMP', '161/162', 'asks network devices how they are, 162 is for traps'],
  ['LDAP', '389', 'phone book of users'], ['HTTPS', '443', 'web page, encrypted'], ['SMB', '445', 'Windows file and printer shares'], ['Syslog', '514', 'collects log messages'],
  ['SMTPS (submission with TLS)', '587', 'sends mail out, encrypted'], ['LDAPS', '636', 'phone book of users, encrypted'], ['SQL Server', '1433', 'Microsoft database'], ['RDP', '3389', 'remote Windows desktop'], ['SIP', '5060/5061', 'starts internet phone calls, 5061 is encrypted'],
];

const text = (n: number) => [24, 16, 8, 0].map(s => (n >>> s) & 255).join('.');
export interface Net { ip: string; bits: number; mask: string; network: string; first: string; last: string; broadcast: string; hosts: number; block: number; octet: number; value: number }
export const subnet = (a: number, bits: number): Net => {
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0, net = (a & mask) >>> 0, end = (net | ~mask) >>> 0, octet = Math.ceil(bits / 8);
  return { ip: text(a), bits, mask: text(mask), network: text(net), first: text(net + 1), last: text(end - 1), broadcast: text(end), hosts: 2 ** (32 - bits) - 2, block: 2 ** (octet * 8 - bits), octet, value: (a >>> (32 - octet * 8)) & 255 };
};
export const randomNet = (hard: boolean): Net => {
  const r = (n: number) => Math.floor(Math.random() * n), from = [[10, r(256)], [172, 16 + r(16)], [192, 168]][r(3)];
  const bits = hard ? 17 + r(14) : 24 + r(7);
  const n = subnet(((from[0] << 24) | (from[1] << 16) | (r(256) << 8) | (1 + r(254))) >>> 0, bits);
  return n.ip === n.network || n.ip === n.broadcast ? randomNet(hard) : n;   // a device never has one of these two
};
