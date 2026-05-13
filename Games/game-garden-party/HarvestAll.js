const mobileIcon = `
<svg id="harvest-all-button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
<path d="M46.6762 29.9173C50.4105 28.9167 54.2489 31.1332 55.2495 34.8675L60.4526 54.2825C61.3442 52.702 62.8466 51.4673 64.7378 50.9603C68.1964 50.0335 71.7426 51.8672 73.0425 55.1097C73.929 53.4963 75.4462 52.2323 77.3647 51.7181C80.9133 50.7673 84.5531 52.7221 85.7651 56.1234C86.8049 55.5677 87.9562 55.1767 89.1889 54.9925C94.5 54.1992 99.569 57.5079 100.809 62.7327C101.8 66.91 102.852 71.7354 103.382 75.4075C103.879 78.8483 104.225 83.1379 104.458 86.9339C104.673 90.4177 103.099 93.5906 100.511 95.5999L101.966 101.031C103.11 105.298 100.577 109.685 96.3091 110.828L75.0591 116.523C70.7915 117.666 66.4037 115.133 65.2602 110.866L63.9555 105.993C57.5305 102.51 52.7975 92.6928 48.354 87.1028C44.9175 82.7798 45.6358 76.4899 49.9585 73.053C50.2385 72.8304 50.5275 72.6247 50.8227 72.4368L41.727 38.4905C40.7267 34.7566 42.9425 30.9182 46.6762 29.9173Z" fill="#F7F0E7"/>
<path d="M40.5346 10.8577C53.8711 7.28438 67.5802 15.1991 71.1538 28.5355C72.5164 33.621 72.2058 38.7633 70.563 43.3753L70.27 44.1985L69.4145 44.0189C68.2117 43.7655 66.966 43.6668 65.7055 43.7444L64.8891 43.7952L64.6782 43.0052L64.6001 42.7161L64.5141 42.3939L64.6382 42.0843C66.1206 38.3996 66.4651 34.222 65.3579 30.0892C62.6421 19.9536 52.224 13.9382 42.0884 16.6536C31.9528 19.3697 25.937 29.7884 28.6528 39.9241C29.9855 44.8971 33.1718 48.8764 37.271 51.3216L37.6704 51.553L38.0356 51.7601L38.145 52.1653L39.9985 59.0853L38.1743 58.3948C30.9095 55.6449 25.022 49.5568 22.8569 41.4769C19.2834 28.1404 27.1984 14.4315 40.5346 10.8577Z" fill="#F7F0E7"/>
</svg>
`
const desktopIcon = `
<svg id="harvest-all-button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
<path d="M105.777 8C113.632 8 120 14.3679 120 22.2227V105.777C120 113.632 113.632 120 105.777 120H22.2227C14.3679 120 8 113.632 8 105.777V22.2227C8 14.3679 14.3679 8 22.2227 8H105.777ZM29.875 15.875C22.143 15.875 15.875 22.143 15.875 29.875V94.625C15.875 102.357 22.143 108.625 29.875 108.625H98.125C105.857 108.625 112.125 102.357 112.125 94.625V29.875C112.125 22.143 105.857 15.875 98.125 15.875H29.875Z" fill="#F7F0E7" />
<path d="M82.6356 89.084C74.3476 89.084 63.0356 89 48.6996 88.832C47.5796 88.832 46.5436 88.524 45.5916 87.908C44.6956 87.236 44.0236 86.424 43.5756 85.472C42.9036 84.464 42.5676 83.372 42.5676 82.196C42.6236 80.236 42.5956 72.34 42.4836 58.508C42.4276 48.428 42.6796 40.504 43.2396 34.736C43.2956 34.008 43.4636 33.336 43.7436 32.72C44.1916 31.6 44.8916 30.704 45.8436 30.032C46.7956 29.304 47.8876 28.912 49.1196 28.856C53.2076 28.8 58.7236 28.772 65.6676 28.772C72.6116 28.828 78.1276 28.828 82.2156 28.772C83.7276 28.772 84.9316 29.164 85.8276 29.948C86.7796 30.732 87.4236 31.712 87.7596 32.888C88.0956 34.008 88.1236 35.156 87.8436 36.332C87.5636 37.452 86.9476 38.404 85.9956 39.188C85.0996 39.972 83.8956 40.364 82.3836 40.364C79.2476 40.364 74.5716 40.336 68.3556 40.28C62.1396 40.28 57.4636 40.308 54.3276 40.364C54.1596 43.78 54.0476 47.812 53.9916 52.46C56.6796 52.404 64.9676 52.376 78.8556 52.376C80.4236 52.376 81.6556 52.768 82.5516 53.552C83.5036 54.336 84.1196 55.316 84.3996 56.492C84.7356 57.612 84.7356 58.76 84.3996 59.936C84.1196 61.056 83.5036 62.008 82.5516 62.792C81.6556 63.576 80.4236 63.968 78.8556 63.968C64.9116 63.968 56.6516 63.996 54.0756 64.052C54.1876 70.324 54.2156 74.748 54.1596 77.324C65.5276 77.436 75.0196 77.492 82.6356 77.492C84.1476 77.492 85.3516 77.884 86.2476 78.668C87.1996 79.452 87.8156 80.432 88.0956 81.608C88.4316 82.728 88.4316 83.876 88.0956 85.052C87.8156 86.172 87.1996 87.124 86.2476 87.908C85.3516 88.692 84.1476 89.084 82.6356 89.084Z" fill="#F7F0E7" />
</svg>
`

const playcoin_icon = `
<svg id="playcash-icon" xmlns="http://www.w3.org/2000/svg" width="49" height="49" viewBox="0 0 128 128" fill="none">
<path d="M116 64.5C116 93.4949 92.4949 117 63.5 117C34.5051 117 11 93.4949 11 64.5C11 35.5051 34.5051 12 63.5 12C92.4949 12 116 35.5051 116 64.5Z" fill="#F8C01C"/>
<path d="M96 67.5C96 88.763 78.763 106 57.5 106C36.237 106 19 88.763 19 67.5C19 46.237 36.237 29 57.5 29C78.763 29 96 46.237 96 67.5Z" fill="#FDDA3E"/>
<path d="M27.5 70.5C56.7 70.5 82.3333 50.1667 91.5 40C117.5 72.8 91 94.6667 74.5 101.5C37 107.5 26.3333 80.8333 27.5 70.5Z" fill="url(#paint0_linear_3_941)"/>
<path d="M90.6999 110.403C73.5194 120.368 53.1887 119.881 36.9988 110.909C52.3795 117.72 70.6721 117.33 86.3442 108.239C112.449 93.097 121.393 59.5607 106.322 33.3337C101.169 24.368 93.8769 17.4185 85.4676 12.7576C95.7057 17.2922 104.654 25.0163 110.677 35.4974C125.749 61.7244 116.805 95.2607 90.6999 110.403Z" fill="#9F3307"/>
<path d="M107.918 67.7126C108.96 67.747 109.622 68.5887 109.529 69.4186C106.962 92.4056 87.5367 110.225 63.8631 111.156C63.0574 111.188 62.2943 110.497 62.327 109.501C62.3572 108.585 63.1579 107.724 64.2899 107.665C85.6525 106.545 103.23 90.5037 105.86 69.6364C106.009 68.456 106.962 67.6811 107.918 67.7126Z" fill="#FFFB9B"/>
<path d="M60.2664 15.1344C62.3228 14.9858 63.9997 16.6714 63.9998 18.7331C63.9998 20.7949 62.3228 22.45 60.2684 22.6256C39.8901 24.3678 23.6443 40.2435 21.7948 60.194C21.6004 62.2888 19.9133 63.9997 17.8094 63.9997C15.7056 63.9996 13.9848 62.2884 14.1493 60.1911C16.0381 36.1163 35.6797 16.9131 60.2664 15.1344Z" fill="#FFFB9B"/>
<path d="M79.5996 48.6846C82.6449 48.6846 85.5199 49.1937 87.8198 50.6499C90.1106 52.082 91.8866 54.4035 91.8867 57.6172C91.8866 59.113 91.5223 60.6106 90.6621 61.9375C90.0371 62.9016 89.2514 63.759 88.2822 64.4209C87.0631 65.2535 85.4562 65.2488 84.2412 64.4102C83.6843 64.0259 83.0743 63.6902 82.4043 63.4072L82.3828 63.3984L82.3623 63.3896C82.0465 63.2518 81.5394 63.124 80.7559 63.124C79.2717 63.1241 78.6513 63.5652 78.3008 63.9893C77.8645 64.5172 77.3917 65.5569 77.3916 67.6602C77.3916 69.6964 77.8753 70.6945 78.3457 71.2246C78.8929 71.8094 79.6953 72.2441 81.1562 72.2441C82.0648 72.2441 82.5963 72.1121 82.8691 71.999L82.8896 71.9902L82.9102 71.9824C83.6254 71.6961 84.2924 71.3752 84.9131 71.0225C86.2262 70.2764 87.8671 70.4399 89.007 71.4305L89.0264 71.4473C89.909 72.2146 90.608 73.1566 91.1055 74.2402L91.2197 74.4775C91.765 75.6715 91.9765 76.9398 91.9766 78.1729C91.9766 81.2259 90.248 83.4062 88.2021 84.7676L88.1924 84.7744L88.1836 84.7793C85.9682 86.2342 83.0819 86.6846 80.0889 86.6846C77.7485 86.6846 75.495 86.3333 73.3506 85.6045C71.1405 84.8533 69.157 83.6844 67.4482 82.0859L67.4131 82.0527C65.6826 80.3922 64.3513 78.3565 63.3926 76.0215L63.3779 75.9844L63.3643 75.9482C63.0078 75.0301 62.7253 74.0702 62.5109 73.0734C62.4563 72.8198 62.1377 72.7259 61.9502 72.9053L61.9473 72.9082C60.5705 74.2218 58.9039 75.1559 57.0732 75.793L57.0264 75.8096C56.504 75.9837 55.9677 76.1297 55.4188 76.2498C53.2948 76.7143 51.5381 78.4257 51.5381 80.5999V81.445C51.5381 83.1614 50.3945 84.6677 48.7412 85.1289C48.1322 85.2987 47.3764 85.4179 46.622 85.5144C46.6212 85.5145 46.6204 85.5144 46.6196 85.5142C46.6189 85.5139 46.618 85.5138 46.6172 85.5139C45.765 85.6266 44.9099 85.6846 44.0537 85.6846C43.1436 85.6846 42.2367 85.6046 41.3633 85.4062C40.4039 85.2112 39.4472 84.8219 38.5879 84.1631C37.5669 83.3802 36.8913 82.3483 36.4912 81.2578C36.0887 80.1603 35.9766 78.9951 35.9766 77.9404V56.0107C35.9766 54.7004 36.3228 53.072 37.5889 51.7773L37.917 51.4639C38.6958 50.7673 39.5826 50.2943 40.4678 49.9766L40.9766 49.8027C42.1555 49.4209 43.4112 49.1593 44.7256 48.999L45.2891 48.9258C46.606 48.7651 47.9256 48.6846 49.2461 48.6846C53.9098 48.6846 58.0966 49.696 61.2422 52.2949C61.8397 52.7886 62.3795 53.3178 62.8623 53.8794C63.8305 55.0056 65.8318 55.1052 66.8369 54.0117L67.1553 53.6758L67.1719 53.6592C68.8212 51.9996 70.7401 50.7486 72.8936 49.9111C75.0213 49.0838 77.2665 48.6846 79.5996 48.6846Z" fill="#BE7706"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M63.5 24C85.8675 24 104 42.1325 104 64.5C104 86.8675 85.8675 105 63.5 105C41.1325 105 23 86.8675 23 64.5C23 42.1325 41.1325 24 63.5 24ZM63.5 28C43.3416 28 27 44.3416 27 64.5C27 84.6584 43.3416 101 63.5 101C83.6584 101 100 84.6584 100 64.5C100 44.3416 83.6584 28 63.5 28Z" fill="#BE7706"/>
<path d="M79.208 55.3682C81.9196 55.3682 84.0126 55.8101 85.4863 56.6943L85.7588 56.8633C87.08 57.7216 87.7411 58.8 87.7412 60.0986L87.7314 60.3818C87.6895 61.0296 87.5012 61.599 87.166 62.0889L87.0195 62.293C86.7474 62.6559 86.4477 62.9638 86.1203 63.2164C85.9545 63.3444 85.7265 63.3429 85.5498 63.2305C84.8664 62.8082 84.1379 62.4423 83.3643 62.1328C82.6165 61.8234 81.7556 61.6491 80.7822 61.6104L80.3574 61.6025C78.0881 61.6026 76.349 62.2945 75.1406 63.6797C73.9323 65.0649 73.3282 67.025 73.3281 69.5596C73.3281 72.1237 73.9911 74.0991 75.3174 75.4844L75.5771 75.7354C76.8134 76.8718 78.3992 77.4779 80.335 77.5537L80.7559 77.5625C81.9639 77.5625 82.9806 77.4002 83.8057 77.0762C84.0456 76.9852 84.282 76.8907 84.515 76.7927C85.5793 76.345 86.9128 76.4207 87.3867 77.4736C87.6814 78.0336 87.8291 78.6967 87.8291 79.4629C87.8291 80.6712 87.1515 81.7029 85.7959 82.5576L85.5391 82.708C84.2127 83.4334 82.2642 83.7959 79.6943 83.7959L78.96 83.7822C77.2577 83.721 75.6457 83.4461 74.124 82.9561C72.3851 82.3961 70.8672 81.5411 69.5703 80.3916C68.2735 79.2127 67.2419 77.7391 66.4756 75.9707C65.7387 74.1728 65.3701 72.0354 65.3701 69.5596C65.3702 67.2608 65.7243 65.2418 66.4316 63.5029C67.1685 61.7347 68.1558 60.2464 69.3936 59.0381C70.5817 57.9052 71.9511 57.0308 73.502 56.416L73.8145 56.2969C75.4944 55.678 77.2923 55.3682 79.208 55.3682Z" fill="#461A03"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M50.0713 55.4668C53.7719 55.5687 56.6304 56.4353 58.6475 58.0654L59.0391 58.3984C60.93 60.1012 61.8749 62.3481 61.875 65.1387C61.875 66.5827 61.6394 67.8944 61.168 69.0732C60.7259 70.2227 60.0475 71.2253 59.1338 72.0801L58.791 72.3809C57.9626 73.0643 56.9425 73.6127 55.7305 74.0254L55.2109 74.1807C54.1527 74.4708 52.97 74.6363 51.6631 74.6777L50.999 74.6885C49.2656 74.6885 47.8604 76.0937 47.8604 77.8271V81.2526C47.8604 82.1799 47.2336 82.9738 46.3135 83.0889C45.6356 83.1773 44.9572 83.2207 44.2793 83.2207C43.6015 83.2207 42.9973 83.1618 42.4668 83.0439C41.9658 82.9555 41.5382 82.7789 41.1846 82.5137C40.8309 82.2484 40.5655 81.8797 40.3887 81.4082C40.234 80.9956 40.1473 80.4702 40.1279 79.832L40.124 79.5518V58.7285C40.124 58.1096 40.2861 57.6377 40.6104 57.3135C40.964 56.96 41.4352 56.6799 42.0244 56.4736C43.0265 56.12 44.1614 55.869 45.4287 55.7217C46.7255 55.5448 48.0225 55.457 49.3193 55.457L50.0713 55.4668ZM49.9385 61.6465C49.4671 61.6465 49.0693 61.661 48.7451 61.6904C48.2041 61.6904 47.8164 62.1725 47.8164 62.7135V66.2891C47.8164 67.5829 48.8653 68.6318 50.1592 68.6318C51.3971 68.6318 52.3408 68.352 52.9893 67.792C53.6248 67.2393 53.9622 66.4272 54.002 65.3564L54.0059 65.1387C54.0058 64.0188 53.6516 63.1646 52.9443 62.5752C52.3512 62.0337 51.5103 61.7289 50.4209 61.6611L49.9385 61.6465Z" fill="#461A03"/>
<path d="M79.208 52.3682C81.9196 52.3682 84.0126 52.8101 85.4863 53.6943L85.7588 53.8633C87.08 54.7216 87.7411 55.8 87.7412 57.0986L87.7314 57.3818C87.6895 58.0296 87.5012 58.599 87.166 59.0889L87.0195 59.293C86.7474 59.6559 86.4474 59.9641 86.1201 60.2168C85.9543 60.3446 85.7264 60.3429 85.5498 60.2305C84.8664 59.8082 84.1379 59.4423 83.3643 59.1328C82.6165 58.8234 81.7556 58.6491 80.7822 58.6104L80.3574 58.6025C78.0881 58.6026 76.349 59.2945 75.1406 60.6797C73.9323 62.0649 73.3282 64.025 73.3281 66.5596C73.3281 69.1237 73.9911 71.0991 75.3174 72.4844L75.5771 72.7354C76.8134 73.8718 78.3992 74.4779 80.335 74.5537L80.7559 74.5625C81.9639 74.5625 82.9806 74.4002 83.8057 74.0762C84.0454 73.9852 84.2818 73.8909 84.5146 73.793C85.5789 73.3453 86.9128 73.4207 87.3867 74.4736C87.6814 75.0336 87.8291 75.6967 87.8291 76.4629C87.8291 77.6712 87.1515 78.7029 85.7959 79.5576L85.5391 79.708C84.2127 80.4334 82.2642 80.7959 79.6943 80.7959L78.96 80.7822C77.2577 80.721 75.6457 80.4461 74.124 79.9561C72.3851 79.3961 70.8672 78.5411 69.5703 77.3916C68.2735 76.2127 67.2419 74.7391 66.4756 72.9707C65.7387 71.1728 65.3701 69.0354 65.3701 66.5596C65.3702 64.2608 65.7243 62.2418 66.4316 60.5029C67.1685 58.7347 68.1558 57.2464 69.3936 56.0381C70.5817 54.9052 71.9511 54.0308 73.502 53.416L73.8145 53.2969C75.4944 52.678 77.2923 52.3682 79.208 52.3682Z" fill="#FDF065"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M50.0713 52.4668C53.7719 52.5687 56.6304 53.4353 58.6475 55.0654L59.0391 55.3984C60.93 57.1012 61.8749 59.3481 61.875 62.1387C61.875 63.5827 61.6394 64.8944 61.168 66.0732C60.7259 67.2227 60.0475 68.2253 59.1338 69.0801L58.791 69.3809C57.9626 70.0643 56.9425 70.6127 55.7305 71.0254L55.2109 71.1807C54.1527 71.4708 52.97 71.6363 51.6631 71.6777L50.999 71.6885H49.8604C48.7558 71.6885 47.8604 72.5839 47.8604 73.6885V78.2959C47.8602 79.1976 47.251 79.9708 46.3564 80.084C46.3423 80.0858 46.3278 80.0871 46.3135 80.0889C45.6356 80.1773 44.9572 80.2207 44.2793 80.2207C43.6015 80.2207 42.9973 80.1618 42.4668 80.0439C41.9658 79.9555 41.5382 79.7789 41.1846 79.5137C40.8309 79.2484 40.5655 78.8797 40.3887 78.4082C40.234 77.9956 40.1473 77.4702 40.1279 76.832L40.124 76.5518V55.7285C40.124 55.1096 40.2861 54.6377 40.6104 54.3135C40.964 53.96 41.4352 53.6799 42.0244 53.4736C43.0265 53.12 44.1614 52.869 45.4287 52.7217C46.7255 52.5448 48.0225 52.457 49.3193 52.457L50.0713 52.4668ZM49.9385 58.6465C49.4671 58.6465 49.0693 58.661 48.7451 58.6904C48.2041 58.6904 47.8164 59.1729 47.8164 59.7139V63.6318C47.8164 64.7364 48.7118 65.6318 49.8164 65.6318H50.1592C51.3971 65.6318 52.3408 65.352 52.9893 64.792C53.6248 64.2393 53.9622 63.4272 54.002 62.3564L54.0059 62.1387C54.0058 61.0188 53.6516 60.1646 52.9443 59.5752C52.3512 59.0337 51.5103 58.7289 50.4209 58.6611L49.9385 58.6465Z" fill="#FDF065"/>
<path d="M116 64.5C116 35.5051 92.4949 12 63.5 12C34.5051 12 11 35.5051 11 64.5C11 93.4949 34.5051 117 63.5 117V121C32.2959 121 7 95.7041 7 64.5C7 33.2959 32.2959 8 63.5 8C94.7041 8 120 33.2959 120 64.5C120 95.7041 94.7041 121 63.5 121V117C92.4949 117 116 93.4949 116 64.5Z" fill="#2B241B"/>
<path d="M63.5 24C78.2207 24 91.1058 31.8546 98.1963 43.6006C90.8278 33.5371 78.9283 27 65.5 27C43.1325 27 25 45.1325 25 67.5C25 75.1463 27.12 82.2971 30.8027 88.3984C25.8981 81.6994 23 73.4387 23 64.5C23 42.1325 41.1325 24 63.5 24Z" fill="#9F3307"/>
<defs>
<linearGradient id="paint0_linear_3_941" x1="59.8626" y1="51.4831" x2="85.9593" y2="117.459" gradientUnits="userSpaceOnUse">
<stop stop-color="#FCC723"/>
<stop offset="1" stop-color="#EA9A0A"/>
</linearGradient>
</defs>
</svg>
`

const playcash_icon = `
<svg xmlns="http://www.w3.org/2000/svg" width="48" height="38" viewBox="0 0 48 38" fill="none">
<path d="M27.4557 37.874C34.2261 36.0599 43.4477 32.8674 45.0507 32.3082C45.2088 32.253 45.338 32.1426 45.4195 31.9964L46.8156 29.4909L9.90955 38.8472L3.67519 16.9054L2.19094 19.2541C2.10289 19.3934 2.06744 19.5564 2.09283 19.7193C2.28525 20.9535 3.17883 26.5155 4.26914 30.5846C5.29763 34.423 7.33705 39.9142 7.98575 41.6314C8.10329 41.9425 8.42322 42.1198 8.74952 42.0553C11.1808 41.5749 20.9806 39.609 27.4557 37.874Z" fill="#1B5A22" />
<path d="M3.05727 18.2187C2.93476 17.4904 3.41153 16.8044 4.1358 16.6597C7.40399 16.0072 16.1606 14.218 22.1101 12.6239C27.8807 11.0776 36.03 8.36987 39.3952 7.23302C40.2039 6.95984 41.0646 7.47773 41.2075 8.31922C41.6208 10.7528 42.4612 15.4269 43.3372 18.6961C44.2394 22.0631 45.9195 26.702 46.7564 28.9496C47.0275 29.6777 46.6523 30.4845 45.9164 30.7335C42.6888 31.8256 34.3174 34.6151 28.4257 36.1938C22.3728 37.8157 13.4146 39.6393 10.2861 40.2627C9.63371 40.3927 8.98642 40.0358 8.7534 39.4127C7.95531 37.2786 6.17698 32.4044 5.23916 28.9044C4.32454 25.491 3.44872 20.5458 3.05727 18.2187Z" fill="#59AE3F" />
<path d="M6.63394 18.7756C6.63394 18.7756 16.5023 16.8061 22.7174 15.1407C28.9325 13.4754 38.4635 10.2469 38.4635 10.2469C38.4635 10.2469 39.3174 15.9802 40.2725 19.5445C41.2275 23.1088 43.3546 28.5009 43.3546 28.5009C43.3546 28.5009 33.8236 31.7293 27.6085 33.3946C21.3934 35.06 11.5251 37.0296 11.5251 37.0296C11.5251 37.0296 9.39796 31.6375 8.44291 28.0732C7.48786 24.5089 6.63394 18.7756 6.63394 18.7756Z" fill="#7AD74E" />
<path d="M4.66425 16.6438C7.83575 16.0115 16.3257 14.2794 22.0911 12.7346C27.6832 11.2362 35.5836 8.60836 38.8485 7.50432C39.2123 7.38141 39.5867 7.40593 39.9112 7.54121C40.0016 7.57898 40.0712 7.64549 40.1047 7.73501C40.1366 7.82066 40.1286 7.90836 40.1039 7.98085C40.0557 8.12222 39.9315 8.24973 39.7742 8.30295C36.5102 9.40671 28.5999 12.0376 22.9957 13.5392C17.218 15.0874 8.71736 16.8219 5.54693 17.454C4.93521 17.5759 4.5335 18.1566 4.63773 18.7748C5.02036 21.0433 5.87476 25.8553 6.76385 29.1735C7.67556 32.576 9.40418 37.321 10.1813 39.4019C10.2283 39.5281 10.2031 39.6657 10.1302 39.761C10.0928 39.8099 10.038 39.8531 9.96778 39.8726C9.89485 39.8927 9.81822 39.8832 9.74963 39.8475C9.4337 39.6829 9.17733 39.4044 9.0441 39.0479C8.31587 37.0979 6.74637 32.7936 5.79784 29.445L5.61668 28.789C4.72284 25.4531 3.86627 20.626 3.48378 18.3583C3.3487 17.557 3.87071 16.802 4.66425 16.6438Z" fill="#85E259" />
<path d="M8.86277 17.4731L9.76014 17.2856C12.1694 16.778 16.6253 15.8117 19.7622 14.9711C23.2385 14.0397 34.1595 10.8334 36.2331 10.1504L36.3536 10.1134C36.9584 9.94135 37.5907 9.96151 38.1632 10.1595L38.1648 10.1601C38.6241 10.3194 39.1651 10.6856 39.4462 11.3464L39.4725 11.411L39.4729 11.4127C39.7234 12.0595 39.6003 12.6475 39.4522 13.0074C39.1753 13.6798 38.6131 14.1255 38.0311 14.3174C35.9658 14.9977 24.939 18.2396 21.3327 19.2059C19.5014 19.6966 17.2568 20.2239 15.212 20.6821C13.0584 21.1647 11.5967 23.251 12.1213 25.3947C12.1612 25.5574 12.2014 25.7152 12.2419 25.8663C12.7165 27.6375 14.5586 33.4812 15.0084 34.6382L15.009 34.6392C15.3321 35.4722 15.0842 36.3073 14.6202 36.8417L14.62 36.8421C14.3731 37.1262 14.0141 37.3887 13.5492 37.5169L13.5478 37.5173C13.059 37.6517 12.5451 37.6102 12.0915 37.4105L12.0904 37.4104C11.4709 37.1372 10.9089 36.6231 10.6237 35.8898C10.2045 34.8113 8.38511 29.0426 7.82754 27.0891L7.82358 27.0743L7.72277 26.7101L7.71845 26.694C7.19163 24.7278 6.73422 21.9435 6.53922 20.6868L6.5281 20.6076C6.32369 19.0096 7.49567 17.8182 8.74029 17.5012L8.86277 17.4731Z" fill="#85E259" />
<path d="M22.8517 16.9158C26.6939 15.8862 30.6831 18.3146 31.7617 22.3398C32.8402 26.365 30.5997 30.4629 26.7575 31.4924C22.9153 32.5219 18.9262 30.0932 17.8477 26.068C16.7692 22.0428 19.0095 17.9453 22.8517 16.9158Z" fill="#2A7B31" />
<path fill-rule="evenodd" clip-rule="evenodd" d="M6.36871 17.6914C9.21573 17.1162 16.209 15.6714 21.434 14.3242L22.4539 14.0563C26.9338 12.8559 33.0057 10.889 36.5467 9.71432L37.8974 9.26416C38.7072 8.99274 39.566 9.51616 39.7077 10.3585L39.8608 11.2524C40.2512 13.5026 40.8709 16.8129 41.5206 19.2375L41.6717 19.7852C42.4622 22.5802 43.7543 26.1347 44.4642 28.0308C44.7375 28.761 44.3572 29.5742 43.6181 29.8225L42.2961 30.2639C38.7918 31.4284 32.5556 33.4541 27.9801 34.6801L27.4672 34.8161C22.7887 36.0444 16.4613 37.3812 13.0428 38.0814L11.7298 38.3486C11.0784 38.4798 10.4338 38.1232 10.1997 37.5012C9.51904 35.6925 8.14531 31.9444 7.31581 29.0182L7.15756 28.4451C6.37725 25.5329 5.63999 21.3434 5.29157 19.2471C5.17102 18.5214 5.64765 17.8371 6.36871 17.6914ZM11.7992 17.9622C12.2297 20.7874 10.4051 23.5001 7.57952 24.1364C7.85865 25.5181 8.16796 26.9145 8.48293 28.09C8.83069 29.3878 9.31859 30.915 9.81742 32.3808L9.80596 32.3367C12.6463 31.5824 15.558 33.1994 16.4411 35.9689C19.9396 35.2223 24.2828 34.2503 27.6249 33.3547C30.8331 32.4951 34.8758 31.2354 38.2052 30.1603C37.4729 27.4804 38.8686 24.671 41.4398 23.6324C40.9755 22.2511 40.5272 20.83 40.1956 19.5926C39.8794 18.4126 39.5718 17.0351 39.2937 15.6717C36.7564 16.0639 34.2592 14.6276 33.3368 12.2074C30.0151 13.2782 26.0137 14.5226 22.809 15.3813C19.5084 16.2657 15.271 17.2185 11.7992 17.9622Z" fill="#2A7B31" />
<path d="M25.2836 24.0933C25.7103 23.979 26.0095 23.7954 26.1813 23.5425C26.3605 23.2767 26.3957 22.9406 26.2868 22.5342C26.1833 22.1481 25.9825 21.8862 25.6842 21.7483C25.3934 21.5976 25.0194 21.5835 24.5622 21.706C24.3996 21.7495 24.2639 21.7913 24.1548 21.8314C23.9684 21.8814 23.8793 22.0832 23.9292 22.2696L24.2983 23.6472C24.3964 24.0131 24.7725 24.2303 25.1385 24.1322L25.2836 24.0933ZM25.6663 28.6914C25.7463 28.9902 25.6132 29.3004 25.327 29.4179C25.3158 29.4225 25.3045 29.4271 25.293 29.4318C25.0675 29.5249 24.8379 29.6027 24.6042 29.6654C24.3706 29.728 24.1569 29.7635 23.9631 29.7718C23.7822 29.7876 23.6186 29.7661 23.4722 29.7074C23.3258 29.6486 23.2003 29.5461 23.0958 29.3999C22.9913 29.2537 22.9036 29.0485 22.8328 28.7843L20.9096 21.6067C20.8524 21.3933 20.8648 21.2158 20.9466 21.0741C21.0358 20.9195 21.1725 20.7794 21.3566 20.6539C21.6694 20.4394 22.0374 20.2483 22.4606 20.0804C22.8913 19.8997 23.3302 19.7494 23.7772 19.6296C25.1792 19.254 26.3313 19.2665 27.2336 19.6672C28.1358 20.0679 28.7244 20.7812 28.9994 21.8074C29.1328 22.3052 29.1726 22.779 29.119 23.229C29.0727 23.666 28.9316 24.0741 28.6956 24.4531C28.4671 24.8192 28.1358 25.1475 27.7019 25.438C27.2754 25.7156 26.7523 25.9375 26.1325 26.1035L25.7131 26.2159C25.3472 26.314 25.13 26.6901 25.2281 27.056L25.6663 28.6914Z" fill="#85E259" />
<path d="M43.0708 18.6339C42.3117 15.8008 41.5779 11.9064 41.1292 9.35274L40.9553 8.34729C40.8105 7.49849 39.9468 6.9752 39.1358 7.24935C35.7975 8.37825 27.7705 11.0478 22.0822 12.572L21.7134 11.1955C27.3515 9.68478 35.3376 7.02968 38.679 5.8997C40.3354 5.33961 42.0706 6.41164 42.3599 8.10779C42.7737 10.5345 43.5988 15.0987 44.4473 18.2651C45.3216 21.5281 46.9592 26.063 47.7932 28.3073C48.2084 29.4247 47.8762 30.6473 47.0247 31.3993L46.3969 32.535C46.1501 32.9809 45.7472 33.3309 45.2495 33.5048C43.7077 34.0434 35.0758 37.0359 28.4091 38.8646L27.7705 39.0379C21.327 40.7644 11.6121 42.7096 9.20251 43.1848C8.18666 43.385 7.18907 42.8205 6.8271 41.8605C6.20305 40.2054 4.26572 34.983 3.19849 31.125L3.09785 30.7561C1.9935 26.6347 1.09308 21.0464 0.900335 19.8155C0.820287 19.3039 0.932629 18.7931 1.19912 18.3685L1.88686 17.2723C2.11547 16.2637 2.89395 15.4353 3.94697 15.1791L4.06359 15.1533L5.51609 14.8613C9.41528 14.0708 16.6251 12.5589 21.7134 11.1955L22.0822 12.572L21.5242 12.7197C15.6818 14.2526 7.48506 15.9245 4.34196 16.5511C3.72731 16.6737 3.2908 17.1872 3.24619 17.7873L2.4059 19.1261C2.31783 19.2664 2.28261 19.431 2.30831 19.5952L2.41254 20.2477C2.72724 22.1861 3.52731 26.8531 4.47429 30.3873L4.57261 30.7489C5.61936 34.5323 7.53371 39.6955 8.16044 41.3577C8.27882 41.6717 8.59961 41.8511 8.92692 41.7866C11.2671 41.3251 20.4143 39.4934 26.7933 37.8227L27.4017 37.6615C33.2492 36.0946 40.9466 33.4843 43.8487 32.4826L44.7796 32.1594C44.9183 32.1109 45.0353 32.0195 45.117 31.8986L45.1499 31.8451L45.9183 30.4557C46.4341 30.1234 46.6748 29.4722 46.4779 28.8626L46.4574 28.8036C45.6245 26.5621 43.9646 21.9696 43.0708 18.6339Z" fill="#2B241B" />
</svg>
`

const harvestAllStyle = `
#ui-harvest-all {
  justify-content: center;
  align-items: center;
  position: absolute;
  width: 264px;
  height: 130px;
  z-index: 100;
  transform: translateZ(0);
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  pointer-events: auto !important;
  cursor: pointer;
  
  .text {
	font-family: var(--default-font-family);
	-webkit-text-stroke: var(--stroke-dark-800);
	paint-order: var(--paint-fill-outer-stroke);
  }

  #harvest-all {
    display: flex;
    width: 100%;
    height: 100%;
  }

  #harvest-all-container {
    display: flex;
    width: 100%;
    height: 100%;
    background: #1f1714;
    opacity: 80%;
    border-radius: 20px;
    gap: 12px;
  }

  .secondary-container {
    display: flex;
    flex-grow: 1;
    align-items: center;
  }

  #left-container {
    justify-content: flex-end;
  }

  #right-container {
    justify-content: flex-start;
    .text {
      color: #f7f0e7;
      font-size: 28px;
    }

    #harvest-all-price {
      font-size: 36px;
      font-weight: 700;
    }
  }

  #details-container {
    display: flex;
    flex-direction: column;
  }

  #purchase-details {
    display: flex;
    flex-direction: row;
    gap: 8px;
  }

  #radial-progress {
    display: flex;
    position: relative;
	--harvestAllAngle: 0deg;
    background: conic-gradient(#f7f0e7 var(--harvestAllAngle), #2e2623 0deg);
	transition: --harvestAllAngle 0.1s linear;
    border-radius: 50%;
    width: 84px;
    height: 84px;
    align-items: center;
    justify-content: center;
  }

  #radial-progress::before {
    content: "";
    position: absolute;
    background-color: #2e2623;
    border-radius: 50%;
    width: 64px;
    height: 64px;
  }

  #harvest-all-button {
    position: relative;
    width: 48px;
    height: 48px;
  }
}
`
const harvestAllHtml = `
  <div id="harvest-all">
    <div id="harvest-all-container">
      <div id="left-container" class="secondary-container">
        <div id="radial-progress">
        </div>
      </div>
      <div id="right-container" class="secondary-container">
        <div id="details-container">
          <span id="harvest-all-text" class="text">
            Harvest All
          </span>
          <div id="purchase-details">
			${playcoin_icon}
            <span id="harvest-all-price" class="text">
              375
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
`

const rarityOrder = {
  common: 1,
  uncommon: 2,
  rare: 3,
  legendary: 4,
  mythical: 5,
  divine: 6,
  prismatic: 7
}
let game;
let player;
let inputManager;
let multiplayerState;

let perkId = "PERKS0001";
let purchaseType = "playcoin";
let harvestAllPrice = '...'; // base is 1_000_000
let isPriceUpdated = false;

let object;
let cssObj;
let element;
let isHarvestAllUiOpen;
let isHarvestAllConfirmationOpen;

let isHolding = false;
let isPointerDown = false;
let currentHoldProgress;
let isUsable = false;

const offsets = { x: 0, y: 2, z: 0 };
let holdDuration = 1;
const harvestAllUi = {
  main: undefined,
  progressBar: undefined,
  harvestAllButton: undefined,
  price: undefined,
}

this.init = function (_game) {
  game = _game;
  inputManager = _game.inputManager;
  player = _game.player;
  multiplayerState = _game.multiplayerState;

  //harvestAllPrice = this.attributes.harvestAllPrice;
  offsets.x = this.attributes.offsetX;
  offsets.y = this.attributes.offsetY;
  offsets.z = this.attributes.offsetZ;
  holdDuration = this.attributes.holdDuration ?? 1;
}

this.onStart = function () {
  object = this.target;
  object.visible = false;
  object.userData.enableHarvestAll = enableHarvestAll;

  if (multiplayerState) {
    multiplayerState.addOnPlayerRemovedListener(onPlayerRemoved);
    multiplayerState.addOnPlayerDataChangedListener(onPlayerDataChanged);

    object.addEventListener("gardenElder:load", onGardenElderLoad);
    EventBus.instance.subscribe("login.success", onLoginSuccess);
    
  }
}

function onLoginSuccess(event, data) {
  initialSync();
}

let elapsedTime = 0;
this.update = function (deltaTime) {

  if ((inputManager.getAction('use') || isPointerDown) && !isHolding && isHarvestAllUiOpen && !isHarvestAllConfirmationOpen && globalThis.canInteract) {
    startLoader();
  } else if (!inputManager.getAction('use') && !isPointerDown && isHolding) {
    stopLoader();
  }

  if (isUsable && isHolding && !isHarvestAllConfirmationOpen && globalThis.canInteract) {
    elapsedTime += deltaTime;
    const targetProgress = Math.min(elapsedTime / holdDuration, 1);
    currentHoldProgress = THREE.MathUtils.lerp(currentHoldProgress, targetProgress, 10 * deltaTime);
    harvestAllUi.progressBar.style.setProperty('--harvestAllAngle', `${currentHoldProgress * 100 * 3.6}deg`);
    if (currentHoldProgress * 100 >= 99) {
      stopLoader();
      EventBus.instance.send("toggle-harvestAllConfirmation-ui", { toggle: true, price: harvestAllPrice });
      isHarvestAllConfirmationOpen = true;
    }
  }
}

this.onStop = function () {
  removeEventListeners();
}

function enableHarvestAll() {
  if (isUsable) return;
  isUsable = true;
  object.visible = true;

  const syncData = JSON.stringify({ isEnabled: true });
  multiplayerState?.setPlayerData(object.name, syncData);

  setEventListeners();
}

function setEventListeners() {
  EventBus.instance.subscribe("toggle-harvestAll-ui", toggleHarvestAllUiEvent);
  EventBus.instance.subscribe("harvestAll:confirm", harvestAll);
  EventBus.instance.subscribe("batchHarvest:done", onBatchHarvestDone);
  EventBus.instance.subscribe("remote-interact-press", onRemoteInteractPressEvent);
  EventBus.instance.subscribe("remote-interact", onRemoteInteractEvent);
  EventBus.instance.subscribe("harvestAll:confirmation:disable", onConfirmationDisable);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-harvestAll-ui", toggleHarvestAllUiEvent);
  EventBus.instance.unsubscribe("harvestAll:confirm", harvestAll);
  EventBus.instance.unsubscribe("batchHarvest:done", onBatchHarvestDone);
  EventBus.instance.unsubscribe("remote-interact-press", onRemoteInteractPressEvent);
  EventBus.instance.unsubscribe("remote-interact", onRemoteInteractEvent);
  EventBus.instance.unsubscribe("harvestAll:confirmation:disable", onConfirmationDisable);
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);

  object.removeEventListener("gardenElder:load", onGardenElderLoad);
  object.removeEventListener("gardenElder:remove", onGardenElderRemove);

  if (harvestAllUi) {
    harvestAllUi.progressBar.removeEventListener("pointerdown", onPointerDown);
    harvestAllUi.progressBar.removeEventListener("pointerup", onPointerUp);
  }
}

function draw3DUI() {
  if (harvestAllUi.main) return;

  element = document.createElement("div");
  element.id = "ui-harvest-all";
  element.innerHTML = harvestAllHtml;

  harvestAllUi.main = element;
  harvestAllUi.main.addEventListener("pointerdown", onPointerDown);
  harvestAllUi.main.addEventListener("pointerup", onPointerUp);

  harvestAllUi.progressBar = harvestAllUi.main.querySelector("#radial-progress");
  harvestAllUi.progressBar.innerHTML = globalThis.isMobile ? mobileIcon : desktopIcon;

  harvestAllUi.harvestAllButton = harvestAllUi.main.querySelector("#harvest-all-button");

  harvestAllUi.price = harvestAllUi.main.querySelector("#harvest-all-price");
  harvestAllUi.price.textContent = `${harvestAllPrice}`;

  cssObj = new CSS3DSprite(element);
  globalThis.registerWorldSpaceElement(cssObj);

  object.add(cssObj);
  cssObj.position.set(offsets.x, offsets.y, offsets.z);
  cssObj.scale.set(0.008, 0.008, 0.008);

  if (!document.getElementById("harvest-all-style")) {
    const style = document.createElement("style");
    style.id = "harvest-all-style";
    style.textContent = harvestAllStyle;
    document.head.appendChild(style);
  }
}

function toggleHarvestAllUiEvent(event, data) {
  const { toggle } = data;

  if (toggle) {
    draw3DUI();
    showUi();
  } else {
    hideUi();
  }

}

function showUi() {
  if (!harvestAllUi.main) return;

  isHolding = false;
  currentHoldProgress = 0;
  isHarvestAllUiOpen = true;
  cssObj.visible = true;
  harvestAllUi.main.style.display = 'flex';

  if (!isPriceUpdated) {
    getPrice().then(result => {
      if (result.success && !isNaN(result.data)) {
        harvestAllPrice = result.data ?? 1000000;
        isPriceUpdated = true;
        const delay = getDelayToNextHour();
        setTimeout(() => {
          isPriceUpdated = false;
        }, delay);
      } else {
        harvestAllPrice = 1000000;
      }
      harvestAllUi.price.textContent = `${globalThis.numberSymbolFormatter(harvestAllPrice, 2)}`;
      updatePriceTextColor();
    });
  } else {
    updatePriceTextColor();
  }
}

function hideUi() {
  if (!harvestAllUi.main) return;
  if (!isHarvestAllUiOpen) return;

  isHolding = false;
  cssObj.visible = false;
  currentHoldProgress = 0;
  isHarvestAllUiOpen = false;
  harvestAllUi.main.style.display = 'none';
  stopLoader();
}

function onPointerDown(event) {
  startLoader();
  isPointerDown = true;
}

function onRemoteInteractPressEvent(event, data) {
  if (!isHolding && isHarvestAllUiOpen) {
    startLoader();
    isPointerDown = true;
  }
}

function onRemoteInteractEvent(event, data) {
  if (isHolding)
    stopLoader();
}

function onPointerUp(event) {
  stopLoader();
}

function startLoader() {
  if (globalThis.userModel.playcoins < harvestAllPrice) return;

  isHolding = true;
  currentHoldProgress = 0;
}

function stopLoader() {
  isHolding = false;
  isPointerDown = false;
  elapsedTime = 0;
  harvestAllUi.progressBar.style.setProperty('--harvestAllAngle', `${0}deg`);
}

function harvestAll(event) {

  // harvest all logic goes here...
  if (player.userData.isInventoryFull) {
    player.userData.announceFullInventory();
    resetConfirmationModal();
    return;
  }

  const allCrops = globalThis.interactables.filter(i => i.userData?.interactableData?.isCrop);
  allCrops.sort((a, b) => rarityOrder[b.userData.interactableData.rarity] - rarityOrder[a.userData.interactableData.rarity]);

  if (allCrops.length <= 0) {
    onNoCropsHarvested();
    return;
  }

  if (globalThis.userModel.playcoins < harvestAllPrice) {
    EventBus.instance.send("toggle-currency-confirmation", {
      toggle: true,
      currencyType: "playcoin",
      itemName: 'Harvest All Crops',
      itemPrice: harvestAllPrice,
      sufficientCurrency: false,
      confirmData: {
        action: openCurrencyShop,
        text: "Buy Playcoin"
      },
      cancelData: {
        action: undefined,
        text: "Close"
      }
    });

    EventBus.instance.send("toggle-harvestAllConfirmation-ui", { toggle: false, price: harvestAllPrice });
    return;
  }

  const inventoryCapacity = globalThis.getInventoryCapacity();
  const numberOfCropsToHarvest = inventoryCapacity.limit - inventoryCapacity.count;

  for (let i = 0; i < numberOfCropsToHarvest; i++) {
    const target = allCrops[i];
    if (!target) continue;

    let plant;
    target.traverseAncestors(o => {
      if (!!o.parent && o.parent.isScene) {
        plant = o;
      }
    });
    plant.dispatchEvent({ type: 'action.harvest-crop', crop: target, isBatchHarvest: true, sellImmediately: false, valueMultiplier: 1 });
  }

  requestAnimationFrame(() => { EventBus.instance.send("batchHarvest:harvest", { isPurchased: true }); });

}

function onBatchHarvestDone(event, data) {
  resetConfirmationModal();
  globalThis.forceRefreshInventoryAndHotbar();
  updatePrice();
  EventBus.instance.send("show-announcement-notif", { id: "harvest-all:complete", notif: "Harvested crops has been added to the inventory!", type: "update", isStackable: true });
}

function onNoCropsHarvested() {
  resetConfirmationModal();
  EventBus.instance.send("show-announcement-notif", { id: "harvest-all:noCrops", notif: "No crops to harvest in the garden!", type: "update", isStackable: true });
}

function resetConfirmationModal() {
  EventBus.instance.send("harvestAll:done", { isDone: true });
}

function updatePriceTextColor() {
  if (globalThis.userModel.playcoins >= harvestAllPrice) {
    harvestAllUi.price.style.color = '#42A959';
    harvestAllUi.harvestAllButton.style.filter = 'brightness(1)';
  } else {
    harvestAllUi.price.style.color = '#CA5649';
    harvestAllUi.harvestAllButton.style.filter = 'brightness(0.4)';
  }
}

function getDelayToNextHour() {
  const now = new Date();
  const next = new Date(now);
  next.setHours(now.getHours() + 1, 0, 0, 0); // next full hour (HH:00:00)
  const delay = next.getTime() - now.getTime();

  return delay;
}

function onConfirmationDisable(event, data) {
  isHarvestAllConfirmationOpen = false;
}

async function updatePrice() {
  const result = await getPrice();
  if (result.success) {
    harvestAllPrice = result.data;
    harvestAllUi.price.textContent = `${globalThis.numberSymbolFormatter(harvestAllPrice, 2)}`;
    updatePriceTextColor();
  }
}

async function getPrice() {
  return new Promise((resolve) => {
    game.player.userData.sendWsMessage("api:perkPrice:get", {
      perkId: perkId,
      purchaseType: purchaseType,
    }, (response) => {
      resolve(response);
    });
  });
}


//#region MULTIPLAYER

function onPlayerDataChanged(_player, _key) {
  if (player.uuid === _player.uuid) return;
  if (object.name !== _key) return;

  const value = _player.data.get(_key);
  if (!value) return;
  const { isEnabled } = JSON.parse(value);
  if (isEnabled) {
    object.visible = true;
  }
}

function onPlayerRemoved(_player) {
  if (isUsable) return;
  if (player.uuid === _player.uuid) return;

  const playerInRoom = multiplayerState.getPlayers();

  let hasObject = false;
  for (const [key, value] of playerInRoom) {
    if (key.uuid === player.uuid) continue;
    hasObject = value.data.has(object.name);
    if (hasObject) break;
  }

  if (!hasObject) {
    object.visible = false;
  }
}


function initialSync() {
  if (multiplayerState) {
    const playerInRoom = multiplayerState.getPlayers();

    playerInRoom.forEach(p => {
      if (p.uuid === player.uuid) return;
      const value = p.data.get(object.name);
      if (value) {
        const { isEnabled } = JSON.parse(value);

        if (isEnabled) {
          object.visible = true;
        }
      }
    });
  }
}

function onGardenElderLoad(event, data) {
  object.visible = true;
  object.addEventListener("gardenElder:remove", onGardenElderRemove);
}

function onGardenElderRemove(event, data) {
  object.visible = false;
  object.removeEventListener("gardenElder:remove", onGardenElderRemove);
}
//#endregion