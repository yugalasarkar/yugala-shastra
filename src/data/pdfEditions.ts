export interface PdfEditionInfo {
  href: string;
  fileName: string;
  pages: number;
  bytes: number;
  sizeLabel: string;
  sha256: string;
}

export const pdfEditions: Record<string, PdfEditionInfo> = {
  'agni-purana': {     href: '/pdfs/agni-purana.pdf', fileName: 'agni-purana.pdf', pages: 1269, bytes: 20593142, sizeLabel: '20.6 MB', sha256: '4f66fc8153fa0ec4f52964770f680926204b766ac3e9fafa3efacfdbd489d9f4', },
  'ananga-manjari-samputika': {     href: '/pdfs/ananga-manjari-samputika.pdf', fileName: 'ananga-manjari-samputika.pdf', pages: 64, bytes: 3503612, sizeLabel: '3.5 MB', sha256: '60daea7088733992cf71a71a9a9cf1d22f0ef4153f4d87dcdaa26e931d6682bf', },
  'bhagavad-gita': {     href: '/pdfs/bhagavad-gita.pdf', fileName: 'bhagavad-gita.pdf', pages: 90, bytes: 6202197, sizeLabel: '6.2 MB', sha256: '7ef7f9f04482bf1debf21d7233f06277b2b1044d857693d9eed9d9e7d0ea8723', },
  'brahma-purana': {     href: '/pdfs/brahma-purana.pdf', fileName: 'brahma-purana.pdf', pages: 1037, bytes: 23809617, sizeLabel: '23.8 MB', sha256: '1ab7289578eb0e339a40752e7b0f1f8d64a2234af941d7b996644579514bdb81', },
  'brahma-samhita': {     href: '/pdfs/brahma-samhita.pdf', fileName: 'brahma-samhita.pdf', pages: 19, bytes: 3006606, sizeLabel: '3.0 MB', sha256: '9cb79f7b96c0edf4f06ce0f778633783e8eda0e6703ea186705cc6da521136da', },
  'brahmanda-purana': {     href: '/pdfs/brahmanda-purana.pdf', fileName: 'brahmanda-purana.pdf', pages: 1600, bytes: 25769870, sizeLabel: '25.8 MB', sha256: '88b8b643d96da4b069bd9f56245ab5fec89a21e983bc6af6f0d54e3923559dce', },
  'brahmavaivarta-purana': {     href: '/pdfs/brahmavaivarta-purana.pdf', fileName: 'brahmavaivarta-purana.pdf', pages: 1515, bytes: 34523445, sizeLabel: '34.5 MB', sha256: 'e405ff4a41a38f678e2d37c1f2a8c33284eb93a292efe5b7503858a4b10af3c3', },
  'caitanya-caritamrta': {     href: '/pdfs/caitanya-caritamrta.pdf', fileName: 'caitanya-caritamrta.pdf', pages: 2036, bytes: 28496975, sizeLabel: '28.5 MB', sha256: 'e502a2145b0392f904aaa4efe7ff41ff3af7b9c333f85c957130a056d4206801', },
  'devi-bhagavatam': {     href: '/pdfs/devi-bhagavatam.pdf', fileName: 'devi-bhagavatam.pdf', pages: 1985, bytes: 35263859, sizeLabel: '35.3 MB', sha256: '8d5717379bd28c4e24e1e294bfcacb060e0d81f45015c98a9642b0c3582412cd', },
  'garga-samhita': {     href: '/pdfs/garga-samhita.pdf', fileName: 'garga-samhita.pdf', pages: 934, bytes: 21203263, sizeLabel: '21.2 MB', sha256: 'e55d5e313ffc176c0e0fe37fe6ffc3008abaa9fd1bb2e44d7ce62a136b5049a9', },
  'gita-govinda': {     href: '/pdfs/gita-govinda.pdf', fileName: 'gita-govinda.pdf', pages: 45, bytes: 3099581, sizeLabel: '3.1 MB', sha256: 'da237e0222bd434e0ad6f12fd008f04c9149d8158c521752204873513517d716', },
  'kalisantaranopanisad': {     href: '/pdfs/kalisantaranopanisad.pdf', fileName: 'kalisantaranopanisad.pdf', pages: 6, bytes: 2302680, sizeLabel: '2.3 MB', sha256: '9597b90bc3070451a2b1a7f870b606ca998288149fbacb6bd236d21da56ae830', },
  'katha-up': {     href: '/pdfs/katha-up.pdf', fileName: 'katha-up.pdf', pages: 25, bytes: 2758173, sizeLabel: '2.8 MB', sha256: '56ac7e5814c1071e9be65382a878306eaa6f30d6721e1383faeab9f1511fb89e', },
  'lakshmi-tantram': {     href: '/pdfs/lakshmi-tantram.pdf', fileName: 'lakshmi-tantram.pdf', pages: 303, bytes: 4652705, sizeLabel: '4.7 MB', sha256: '33f8b326ff584a3efc9546332bac7453c49a70cfe58ae22da2fada752029c6b1', },
  'lalita-madhava': {     href: '/pdfs/lalita-madhava.pdf', fileName: 'lalita-madhava.pdf', pages: 220, bytes: 7111818, sizeLabel: '7.1 MB', sha256: '25c539cb4af827dbf6f2277a8fbd7abd2b5b57d1205257ce98fc949cd09b04fd', },
  'linga-purana': {     href: '/pdfs/linga-purana.pdf', fileName: 'linga-purana.pdf', pages: 879, bytes: 16880192, sizeLabel: '16.9 MB', sha256: '84d5be4dc3752d7adc7c0c2f590854f7e2f366d8a63517f9477d6bcad7ee310e', },
  'madhava-mahotsava': {     href: '/pdfs/madhava-mahotsava.pdf', fileName: 'madhava-mahotsava.pdf', pages: 226, bytes: 6009732, sizeLabel: '6.0 MB', sha256: '0581fc8dd916c6da42aef581d6346f69a0fbb507d78720e004897b834b352bee', },
  'mahabharata': {     href: '/pdfs/mahabharata.pdf', fileName: 'mahabharata.pdf', pages: 14088, bytes: 185545911, sizeLabel: '185.5 MB', sha256: '42114dc0c719ba8341502696ff3e8610730f336a93a87672a95d233d1a3d6969', },
  'harivamsa-purana': {     href: '/pdfs/mahabharata.pdf', fileName: 'mahabharata.pdf', pages: 14088, bytes: 185545911, sizeLabel: '185.5 MB', sha256: '42114dc0c719ba8341502696ff3e8610730f336a93a87672a95d233d1a3d6969', },
  'markandeya-purana': {     href: '/pdfs/markandeya-purana.pdf', fileName: 'markandeya-purana.pdf', pages: 694, bytes: 12682718, sizeLabel: '12.7 MB', sha256: 'c87c734d5cca8c78bd5b2c1ad8db8c89eb9a0eaa48a8e5ba682d2fa8966f5d83', },
  'matsya-purana': {     href: '/pdfs/matsya-purana.pdf', fileName: 'matsya-purana.pdf', pages: 1520, bytes: 24700439, sizeLabel: '24.7 MB', sha256: 'af447bb833df534b2b3f8b79a934a74aa0aa3cfaffedd68df6d94afca06ca8c6', },
  'meera-brihat-padavali-1': {     href: '/pdfs/meera-brihat-padavali-1.pdf', fileName: 'meera-brihat-padavali-1.pdf', pages: 223, bytes: 6163033, sizeLabel: '6.2 MB', sha256: '9044d7bcf2247e4374df227d45b2f32db253833399ebbc7402bc85451dc1e3a7', },
  'meera-brihat-padavali-2': {     href: '/pdfs/meera-brihat-padavali-2.pdf', fileName: 'meera-brihat-padavali-2.pdf', pages: 67, bytes: 3821444, sizeLabel: '3.8 MB', sha256: 'db095e5a82cf0e7ddf96bd53a7082d77266ea1da3d6b8218ef6b561dbda49379', },
  'meera-sudha-sindhu': {     href: '/pdfs/meera-sudha-sindhu.pdf', fileName: 'meera-sudha-sindhu.pdf', pages: 465, bytes: 11424795, sizeLabel: '11.4 MB', sha256: '0072c6b84bb4c8e12378b7c3f5fb40d232acd463be9c55ba8b83127a6b06f078', },
  'narada-purana': {     href: '/pdfs/narada-purana.pdf', fileName: 'narada-purana.pdf', pages: 1278, bytes: 29987612, sizeLabel: '30.0 MB', sha256: '2a8d515bf5aebb3d1066c35f59a635dbeadfcc7ff528fe5f28c66bd89f24ead6', },
  'naradiya-samhita': {     href: '/pdfs/naradiya-samhita.pdf', fileName: 'naradiya-samhita.pdf', pages: 288, bytes: 5957203, sizeLabel: '6.0 MB', sha256: '13fc8015a785796a4e7d0cd33ad7b36135bee8e2771d00a2f4f4aa51e1f31610', },
  'padma-purana': {     href: '/pdfs/padma-purana.pdf', fileName: 'padma-purana.pdf', pages: 3683, bytes: 76175951, sizeLabel: '76.2 MB', sha256: 'dd734e76a2268858683f7923ddc2a9924712589f18cfb96b27dadaca0802d9ef', },
  'ramayana': {     href: '/pdfs/ramayana.pdf', fileName: 'ramayana.pdf', pages: 2553, bytes: 37440906, sizeLabel: '37.4 MB', sha256: 'fe242c78223702fdbff8a70bb8404060c6662f717e969d2e2627334d668affc4', },
  'rgveda-sakala': {     href: '/pdfs/rgveda-sakala.pdf', fileName: 'rgveda-sakala.pdf', pages: 1126, bytes: 17004431, sizeLabel: '17.0 MB', sha256: 'd2d606e1e3738fde8a18cd5d7533a240e189625183fc9feea128b30569788fd0', },
  'rgveda': {     href: '/pdfs/rgveda-sakala.pdf', fileName: 'rgveda-sakala.pdf', pages: 1126, bytes: 17004431, sizeLabel: '17.0 MB', sha256: 'd2d606e1e3738fde8a18cd5d7533a240e189625183fc9feea128b30569788fd0', },
  'shiva-purana': {     href: '/pdfs/shiva-purana.pdf', fileName: 'shiva-purana.pdf', pages: 2600, bytes: 43475921, sizeLabel: '43.5 MB', sha256: '557ddf8a6b8957e5e6d4d86ecd073530d1bab629fcba4e53e247fef1dce70c71', },
  'skanda-purana': {     href: '/pdfs/skanda-purana.pdf', fileName: 'skanda-purana.pdf', pages: 9507, bytes: 148117428, sizeLabel: '148.1 MB', sha256: 'b800e0a881bae738017fe16a77941e2a9db9fb09e3d2c4f2198b76075e95c249', },
  'srimad-bhagavatam': {     href: '/pdfs/srimad-bhagavatam.pdf', fileName: 'srimad-bhagavatam.pdf', pages: 1259, bytes: 29208597, sizeLabel: '29.2 MB', sha256: '6441a766f18dd39c4cd2c4485a3ad8e13edf8a307177247929c37625d331b914', },
  'upadesamrta': {     href: '/pdfs/upadesamrta.pdf', fileName: 'upadesamrta.pdf', pages: 7, bytes: 2973423, sizeLabel: '3.0 MB', sha256: '9996d332f3376863c240e50d2288fea43e12b2a90d7befd8c818217a25be9b82', },
  'vayu-purana': {     href: '/pdfs/vayu-purana.pdf', fileName: 'vayu-purana.pdf', pages: 2723, bytes: 43829227, sizeLabel: '43.8 MB', sha256: '01d6679dacdea22ff013a0338dd46d3c14c03f33965c52a7961d83ffca01457f', },
  'vishnudharma': {     href: '/pdfs/vishnudharma.pdf', fileName: 'vishnudharma.pdf', pages: 381, bytes: 9585448, sizeLabel: '9.6 MB', sha256: 'feeb132019a081093d0e10ee53386d0569da0592b3b3ae9c539466b6efe52234', },
  'visnu-purana': {     href: '/pdfs/visnu-purana.pdf', fileName: 'visnu-purana.pdf', pages: 2324, bytes: 48541858, sizeLabel: '48.5 MB', sha256: 'c04ebc6bfdbce50c6d4a4239aa725e654a4ea344a32e11d47f5d1efed3181a08', },
};
