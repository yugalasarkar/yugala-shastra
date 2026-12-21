// The citation names the transaction of the original edition permanently.
const firstGitaEdition = '0x68c047e51bf1bf044db71e54b74723805c31186f38013943e94c8cab21824c14';

export function fixedGitaProof(chapter: number, verse: string) {
  return 'https://satya.yugala.org/gita/edition/' + firstGitaEdition + '/' + chapter + '/' + verse;
}
