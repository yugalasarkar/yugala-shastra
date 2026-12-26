export interface PdfEditionInfo {
  href: string;
  fileName: string;
  pages: number;
  bytes: number;
  sizeLabel: string;
  sha256: string;
}

export const pdfEditions: Record<string, PdfEditionInfo> = {
  'agni-purana': {     href: '/pdfs/agni-purana.pdf', fileName: 'agni-purana.pdf', pages: 1264, bytes: 19857055, sizeLabel: '19.9 MB', sha256: '4d7706398a4146778f32f79059baa2b2388bbd1bea28ce10c4c95d9ed14cbf20', },
  'ananga-manjari-samputika': {     href: '/pdfs/ananga-manjari-samputika.pdf', fileName: 'ananga-manjari-samputika.pdf', pages: 64, bytes: 3508430, sizeLabel: '3.5 MB', sha256: '7381a4df8ed36c1822687b86c89bc4399039c2213e698382eee71915c0dc2862', },
  'bhagavad-gita': {     href: '/pdfs/bhagavad-gita.pdf', fileName: 'bhagavad-gita.pdf', pages: 106, bytes: 6227139, sizeLabel: '6.2 MB', sha256: 'cbfd8ee7dea9a32300444ec4c872f79f97f3fafea91f611f3cc9480864b37adf', },
  'brahma-purana': {     href: '/pdfs/brahma-purana.pdf', fileName: 'brahma-purana.pdf', pages: 995, bytes: 22954531, sizeLabel: '23.0 MB', sha256: '3562574bacb82538f3b20161eceea7faf5c601f788b7c78cacb9c82275cc54c7', },
  'brahma-samhita': {     href: '/pdfs/brahma-samhita.pdf', fileName: 'brahma-samhita.pdf', pages: 19, bytes: 3013804, sizeLabel: '3.0 MB', sha256: '94b47a50cc412e35f4041391d5d6137a882092c42f1015115c8f064488ef6b63', },
  'brahmanda-purana': {     href: '/pdfs/brahmanda-purana.pdf', fileName: 'brahmanda-purana.pdf', pages: 1598, bytes: 22942546, sizeLabel: '22.9 MB', sha256: '91f0f37c436857b61e5d821e276164232cb4637b3f414068e58851e7bdf26e2e', },
  'brahmavaivarta-purana': {     href: '/pdfs/brahmavaivarta-purana.pdf', fileName: 'brahmavaivarta-purana.pdf', pages: 1482, bytes: 32118781, sizeLabel: '32.1 MB', sha256: '371cd82c5629f0dcd0e97699657fe9523cd54a1cc1c566ab4eaabea263506a02', },
  'caitanya-caritamrta': {     href: '/pdfs/caitanya-caritamrta.pdf', fileName: 'caitanya-caritamrta.pdf', pages: 2052, bytes: 27044196, sizeLabel: '27.0 MB', sha256: '89402a0ffa9771b91b6dd40545ac78462f45d6e618fe5e82a7936871a6922581', },
  'devi-bhagavatam': {     href: '/pdfs/devi-bhagavatam.pdf', fileName: 'devi-bhagavatam.pdf', pages: 1976, bytes: 32249934, sizeLabel: '32.2 MB', sha256: 'e4d293ce592ab90c808184928e82078a8fe75d5a4e6ff41d7845c8f9d5172f69', },
  'garga-samhita': {     href: '/pdfs/garga-samhita.pdf', fileName: 'garga-samhita.pdf', pages: 926, bytes: 20141475, sizeLabel: '20.1 MB', sha256: 'ddfee9462e616f6796201bb81f1323ee9c4d911c7b8606416e6e0113a9a53868', },
  'gita-govinda': {     href: '/pdfs/gita-govinda.pdf', fileName: 'gita-govinda.pdf', pages: 45, bytes: 3103941, sizeLabel: '3.1 MB', sha256: 'c976d8c826842c7cced8bcce460aaed4e293160d7f8a3e3c78ba53d4cdae95d6', },
  'kalisantaranopanisad': {     href: '/pdfs/kalisantaranopanisad.pdf', fileName: 'kalisantaranopanisad.pdf', pages: 6, bytes: 2306978, sizeLabel: '2.3 MB', sha256: 'cc5c40e06089c91bf5a794a15dac6230dfe4fa3e35c04b3f579f55e7a25242db', },
  'katha-up': {     href: '/pdfs/katha-up.pdf', fileName: 'katha-up.pdf', pages: 25, bytes: 2766165, sizeLabel: '2.8 MB', sha256: 'a84b16e2287224f442f43cbab3285173f2ef8471e0753c5691158ec666714bee', },
  'lakshmi-tantram': {     href: '/pdfs/lakshmi-tantram.pdf', fileName: 'lakshmi-tantram.pdf', pages: 299, bytes: 4621319, sizeLabel: '4.6 MB', sha256: 'd6e336ce3434427b960d2fbd0bbabda05e6437be519e5765af43469ccbfe5d8a', },
  'lalita-madhava': {     href: '/pdfs/lalita-madhava.pdf', fileName: 'lalita-madhava.pdf', pages: 220, bytes: 7116187, sizeLabel: '7.1 MB', sha256: '677063b90ebb07a184d3980d6f7ac59d50c3366dde019d0a426b66317d7d5c51', },
  'linga-purana': {     href: '/pdfs/linga-purana.pdf', fileName: 'linga-purana.pdf', pages: 840, bytes: 15337900, sizeLabel: '15.3 MB', sha256: '8542b7137b5b36bf67dd5b63667b09975ef43ee42ee9610d43e8ef43d5be590e', },
  'madhava-mahotsava': {     href: '/pdfs/madhava-mahotsava.pdf', fileName: 'madhava-mahotsava.pdf', pages: 226, bytes: 6015488, sizeLabel: '6.0 MB', sha256: '1dfd63235809671ff15d8219e1541604a9acb01dd79ab7a05563d19fe94a081a', },
  'mahabharata': {     href: '/pdfs/mahabharata.pdf', fileName: 'mahabharata.pdf', pages: 7770, bytes: 83542001, sizeLabel: '83.5 MB', sha256: 'a0f6bc70b9cd96b3d3a18ef2c1ff9a27b7b208abe2f49c5d216b257c3e25e3de', },
  'harivamsa-purana': {     href: '/pdfs/mahabharata.pdf', fileName: 'mahabharata.pdf', pages: 7770, bytes: 83542001, sizeLabel: '83.5 MB', sha256: 'a0f6bc70b9cd96b3d3a18ef2c1ff9a27b7b208abe2f49c5d216b257c3e25e3de', },
  'markandeya-purana': {     href: '/pdfs/markandeya-purana.pdf', fileName: 'markandeya-purana.pdf', pages: 688, bytes: 12176867, sizeLabel: '12.2 MB', sha256: 'febfacd15c2c07b993c62d08f009b5f1e40f6485b2b1aec0167b2d5cff50a25c', },
  'matsya-purana': {     href: '/pdfs/matsya-purana.pdf', fileName: 'matsya-purana.pdf', pages: 1507, bytes: 23925262, sizeLabel: '23.9 MB', sha256: 'dbb699b48e4a14ac094ae125759fb96904d13cbbda1b091d038571a23bec1331', },
  'meera-brihat-padavali-1': {     href: '/pdfs/meera-brihat-padavali-1.pdf', fileName: 'meera-brihat-padavali-1.pdf', pages: 223, bytes: 6172291, sizeLabel: '6.2 MB', sha256: '3738e80fd2e195ef5f89d049adfd7c9a96b9d6cdd5adff66893b89f994dfc136', },
  'meera-brihat-padavali-2': {     href: '/pdfs/meera-brihat-padavali-2.pdf', fileName: 'meera-brihat-padavali-2.pdf', pages: 67, bytes: 3830753, sizeLabel: '3.8 MB', sha256: '603d4e7142cbdd373876d7ebe0a24764acbc2c5e7bd4c81dec3b253a7d9decd6', },
  'meera-sudha-sindhu': {     href: '/pdfs/meera-sudha-sindhu.pdf', fileName: 'meera-sudha-sindhu.pdf', pages: 465, bytes: 11434257, sizeLabel: '11.4 MB', sha256: '6aa006b15387da7fab75f560a51076dc3095c750408b004d9930e9001ff33ce3', },
  'narada-purana': {     href: '/pdfs/narada-purana.pdf', fileName: 'narada-purana.pdf', pages: 1262, bytes: 28294738, sizeLabel: '28.3 MB', sha256: '1445432e8bc315406375f6ecc8d19f5adc4063cf376c1ccfac7f97aa8f30d3b6', },
  'naradiya-samhita': {     href: '/pdfs/naradiya-samhita.pdf', fileName: 'naradiya-samhita.pdf', pages: 287, bytes: 5915317, sizeLabel: '5.9 MB', sha256: 'c40bd62ca3c08dfa353b9440fbeb74d1f096e8e63193b5c14dec2d3699b102f0', },
  'padma-purana': {     href: '/pdfs/padma-purana.pdf', fileName: 'padma-purana.pdf', pages: 3657, bytes: 70130177, sizeLabel: '70.1 MB', sha256: 'c35826e1bad7561ed3c7dc2aa8b735327c8e19f866d2c7bce45399b09610f5a2', },
  'ramayana': {     href: '/pdfs/ramayana.pdf', fileName: 'ramayana.pdf', pages: 2553, bytes: 34414838, sizeLabel: '34.4 MB', sha256: '578697b78c39d74c8c3b34850957e6549e7283e166b20b25f13d9ec088aca9ee', },
  'rgveda-sakala': {     href: '/pdfs/rgveda-sakala.pdf', fileName: 'rgveda-sakala.pdf', pages: 1126, bytes: 16418581, sizeLabel: '16.4 MB', sha256: 'fc1c0d9da9f2085ae36fb28a44ad70803b0127756b10577744d3d1fb8a17d204', },
  'rgveda': {     href: '/pdfs/rgveda-sakala.pdf', fileName: 'rgveda-sakala.pdf', pages: 1126, bytes: 16418581, sizeLabel: '16.4 MB', sha256: 'fc1c0d9da9f2085ae36fb28a44ad70803b0127756b10577744d3d1fb8a17d204', },
  'shiva-purana': {     href: '/pdfs/shiva-purana.pdf', fileName: 'shiva-purana.pdf', pages: 2559, bytes: 39799050, sizeLabel: '39.8 MB', sha256: '5594c3ad53d515a7590b043e6a0d2873e54320363dfdc7f0805ba99fa4178263', },
  'srimad-bhagavatam': {     href: '/pdfs/srimad-bhagavatam.pdf', fileName: 'srimad-bhagavatam.pdf', pages: 1193, bytes: 28186364, sizeLabel: '28.2 MB', sha256: '8966910a6472626b9e4c558b91667e3a93603eba1d91ee1d9339d1ba832a9d8f', },
  'vayu-purana': {     href: '/pdfs/vayu-purana.pdf', fileName: 'vayu-purana.pdf', pages: 2711, bytes: 38659576, sizeLabel: '38.7 MB', sha256: '69ce429111af7c5db1cb41fe45ba64a778951a0700d4723d426acd4a85d55d4e', },
  'vishnudharma': {     href: '/pdfs/vishnudharma.pdf', fileName: 'vishnudharma.pdf', pages: 381, bytes: 9361937, sizeLabel: '9.4 MB', sha256: 'bbd896437934f7187c02c630c84a8e8eb3d3d0f194fb63c067f45e958f6fc813', },
  'visnu-purana': {     href: '/pdfs/visnu-purana.pdf', fileName: 'visnu-purana.pdf', pages: 2254, bytes: 44454545, sizeLabel: '44.5 MB', sha256: '521b8197be2cb8e8a47bda22ee5235395a552c62a1bffa4cc9c8f264f0c1038e', },
};
