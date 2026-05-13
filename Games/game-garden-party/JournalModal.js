const exclamationIcon = `
<svg class="exclamation-icon disabled" viewBox="0 0 128 128" fill="none">
  <path d="M45 29.0596L45.0264 29.2861L51.0117 71.6455C51.1634 75.3014 52.4311 78.6277 55.2988 80.9492L55.334 80.9775L55.3701 81.0049C55.5297 81.1282 55.691 81.2483 55.8535 81.3643C56.1789 81.5963 56.5105 81.8132 56.8477 82.0156C57.0163 82.1168 57.186 82.2149 57.3574 82.3086C57.872 82.5898 58.3993 82.837 58.9385 83.0498C60.3754 83.6171 61.8969 83.9394 63.4883 84.0039C63.6871 84.012 63.887 84.0156 64.0879 84.0156H64.1592L64.2305 84.0137C67.4543 83.8985 70.3819 82.834 72.8223 80.7598L72.8291 80.7549L72.835 80.749C75.6428 78.3423 76.8561 75.0017 76.9141 71.333L82.9199 29.0605V28.832C82.9199 27.3093 82.727 25.8181 82.2832 24.4199C81.8391 23.0215 81.1437 21.7163 80.1377 20.5664C78.4306 18.5306 76.2422 17.1491 73.6602 16.5156C73.0356 16.349 72.3068 16.2749 71.8066 16.2314C71.1696 16.1761 70.4098 16.1329 69.5918 16.0996C67.9495 16.0328 65.9445 16 63.96 16C61.9754 16 59.9704 16.0328 58.3281 16.0996C57.5101 16.1329 56.7503 16.1761 56.1133 16.2314C55.6131 16.2749 54.8843 16.349 54.2598 16.5156C51.6777 17.1491 49.4884 18.5306 47.7812 20.5664C47.7184 20.6383 47.6571 20.7111 47.5967 20.7842C47.5363 20.8572 47.477 20.9307 47.4189 21.0049C47.3027 21.1534 47.1908 21.304 47.084 21.457C46.9773 21.6099 46.8749 21.7648 46.7773 21.9219C46.5821 22.2361 46.4053 22.5589 46.2451 22.8887C46.1649 23.0538 46.0893 23.221 46.0176 23.3896C45.6594 24.2318 45.4049 25.1163 45.2402 26.0283C45.0755 26.9406 45 27.8802 45 28.832V29.0596ZM55.2725 20.3838C57.0664 19.8719 70.8566 19.8718 72.6484 20.3838C74.4403 20.8105 75.9333 21.7496 77.1279 23.2002C78.3226 24.5655 78.9199 26.4427 78.9199 28.832L72.9199 71.0557C72.9199 73.9568 72.0242 76.1759 70.2324 77.7119L69.9082 77.9756C68.2681 79.2558 66.328 79.9356 64.0879 80.0156C62.6482 80.0156 61.2918 79.7325 60.0186 79.166C59.2545 78.826 58.5205 78.3839 57.8164 77.8398C56.0244 76.3892 55.0853 74.2129 55 71.3115L49 28.832C49 26.4428 49.5974 24.5655 50.792 23.2002C51.9867 21.7495 53.4805 20.8105 55.2725 20.3838ZM63.9609 24C62.0499 24 60.1589 24.0316 58.6553 24.0928C57.9004 24.1235 57.274 24.1606 56.8066 24.2012C56.3501 24.2409 56.222 24.2709 56.2822 24.2549L56.1992 24.2754C55.2737 24.4957 54.5325 24.9507 53.8799 25.7432L53.8418 25.7891L53.8027 25.834C53.4401 26.2485 53.0339 27.0353 53.0029 28.6348L58.9736 70.8574L58.9932 71.0254L58.998 71.1943C59.058 73.2285 59.6576 74.1711 60.3076 74.709C61.4736 75.5968 62.6751 76.0008 64.0215 76.0137C65.4424 75.9499 66.527 75.5344 67.4307 74.834L67.6475 74.6582C68.3443 74.0522 68.9199 73.0633 68.9199 71.0557V70.8262L74.916 28.6309C74.8845 27.034 74.4795 26.2481 74.1172 25.834L74.0781 25.7891L74.04 25.7432C73.3871 24.9503 72.6464 24.4956 71.7217 24.2754L71.6416 24.2549C71.6938 24.269 71.5618 24.2401 71.1143 24.2012C70.6473 24.1606 70.022 24.1235 69.2676 24.0928C67.7641 24.0316 65.8723 24 63.9609 24ZM86.9199 29.29L80.9072 71.6172C80.7913 76.0218 79.2818 80.4112 75.5762 83.6631L75.4238 83.8174L75.2637 83.9307C72.1191 86.5463 68.3681 87.8681 64.373 88.0107L64.3564 88.0117H64.3398L64.2686 88.0137L64.2139 88.0156H64.0879C59.9707 88.0156 56.1824 86.6762 52.9561 84.1934L52.9199 84.167L52.8721 84.1309L52.8242 84.0928L52.7891 84.0645L52.7822 84.0586C48.8494 80.8748 47.2417 76.4081 47.0234 71.9766L41.0537 29.7471L41.0527 29.748L41.0264 29.5215L41 29.292V28.832C41 25.1584 41.928 21.2207 44.7168 17.9961C44.726 17.9851 44.7349 17.9739 44.7441 17.9629C44.7529 17.9528 44.7617 17.9427 44.7705 17.9326C46.9885 15.3135 49.8656 13.4945 53.2285 12.6523V12.6504C53.2479 12.6452 53.2677 12.6418 53.2871 12.6367C53.2937 12.6351 53.3 12.6325 53.3066 12.6309C54.2788 12.3805 55.2787 12.2885 55.7666 12.2461C56.488 12.1834 57.3149 12.1371 58.165 12.1025C59.8763 12.0329 61.9383 12 63.96 12C65.9816 12 68.0436 12.0329 69.7549 12.1025C70.605 12.1371 71.4319 12.1834 72.1533 12.2461C72.6411 12.2885 73.6405 12.3817 74.6123 12.6318L74.6133 12.6309C74.6196 12.6324 74.6256 12.6352 74.6318 12.6367C74.6515 12.6418 74.6717 12.6451 74.6914 12.6504L74.6904 12.6523C78.0543 13.4946 80.9297 15.3138 83.1475 17.9326C83.1659 17.9537 83.1849 17.975 83.2031 17.9961C85.9914 21.2201 86.9199 25.1574 86.9199 28.832V29.29Z" fill="#F7F0E7"></path>
  <path d="M81.2448 96.5206C80.9176 92.9211 79.1179 89.5671 75.8457 86.4585C72.7371 83.1863 69.3831 81.3866 65.7836 81.0594C62.3478 80.7322 59.0756 81.4684 55.967 83.2681C52.8584 85.0678 50.4043 87.522 48.6046 90.6306C46.8048 93.5756 46.0686 96.8478 46.3958 100.447C46.723 104.047 48.5228 107.401 51.795 110.509C54.9036 113.781 58.2576 115.581 61.857 115.908C65.4564 116.236 68.7286 115.499 71.6736 113.7C74.7822 111.9 77.2364 109.446 79.0361 106.337C80.8358 103.229 81.572 99.9564 81.2448 96.5206Z" fill="#F7F0E7"></path>
  <path d="M55 71.312L49 28.832C49 26.4427 49.5973 24.5653 50.792 23.2C51.9867 21.7493 53.48 20.8107 55.272 20.384C57.064 19.872 70.856 19.872 72.648 20.384C74.44 20.8107 75.9333 21.7493 77.128 23.2C78.3227 24.5653 78.92 26.4427 78.92 28.832L72.92 71.056C72.92 73.9573 72.024 76.176 70.232 77.712C68.5253 79.1627 66.4773 79.9307 64.088 80.016C61.784 80.016 59.6933 79.2907 57.816 77.84C56.024 76.3893 55.0853 74.2133 55 71.312Z" fill="#FFC222"></path>
  <path d="M63.96 16C65.9445 16 67.9495 16.0328 69.5918 16.0996C70.4098 16.1329 71.1696 16.1761 71.8066 16.2314C72.3068 16.2749 73.0356 16.349 73.6602 16.5156C76.2422 17.1491 78.4306 18.5306 80.1377 20.5664C82.1496 22.8659 82.9199 25.7865 82.9199 28.832V29.0605L76.9141 71.333C76.8561 75.0017 75.6428 78.3423 72.835 80.749L72.8291 80.7549L72.8223 80.7598C70.3819 82.834 67.4543 83.8985 64.2305 84.0137L64.1592 84.0156H64.0879C60.8708 84.0156 57.9254 82.9794 55.3701 81.0049L55.334 80.9775L55.2988 80.9492C52.4311 78.6277 51.1634 75.3014 51.0117 71.6455L45.0264 29.2861L45 29.0596V28.832C45 25.7865 45.7694 22.8659 47.7812 20.5664C49.4884 18.5306 51.6777 17.1491 54.2598 16.5156C54.8843 16.349 55.6131 16.2749 56.1133 16.2314C56.7503 16.1761 57.5101 16.1329 58.3281 16.0996C59.9704 16.0328 61.9754 16 63.96 16ZM72.6484 20.3838C70.8566 19.8718 57.0664 19.8719 55.2725 20.3838C53.4805 20.8105 51.9867 21.7495 50.792 23.2002C49.5974 24.5655 49 26.4428 49 28.832L55 71.3115C55.0853 74.2129 56.0244 76.3892 57.8164 77.8398C59.6937 79.2904 61.784 80.0156 64.0879 80.0156C66.328 79.9356 68.2681 79.2558 69.9082 77.9756L70.2324 77.7119C72.0242 76.1759 72.9199 73.9568 72.9199 71.0557L78.9199 28.832C78.9199 26.4427 78.3226 24.5655 77.1279 23.2002C75.9333 21.7496 74.4403 20.8105 72.6484 20.3838Z" fill="#332722"></path>
  <path d="M73.0484 98.0873C72.8777 96.2099 71.9391 94.4606 70.2324 92.8393C68.6111 91.1326 66.8617 90.1939 64.9844 90.0233C63.1924 89.8526 61.4857 90.2366 59.8644 91.1753C58.2431 92.1139 56.9631 93.3939 56.0244 95.0153C55.0857 96.5513 54.7017 98.2579 54.8724 100.135C55.0431 102.013 55.9817 103.762 57.6884 105.383C59.3097 107.09 61.0591 108.029 62.9364 108.199C64.8137 108.37 66.5204 107.986 68.0564 107.047C69.6777 106.109 70.9577 104.829 71.8964 103.207C72.8351 101.586 73.2191 99.8793 73.0484 98.0873Z" fill="#FFC222"></path>
  <path d="M57.8603 87.7134C60.1661 86.3785 62.6957 85.7918 65.3457 86.0405C68.3727 86.3157 70.9445 87.816 73.0468 89.9976C75.2434 92.1048 76.7558 94.6852 77.0322 97.7251H77.0312C77.2801 100.375 76.6934 102.905 75.3584 105.211C74.0854 107.41 72.3295 109.174 70.1416 110.459C70.1145 110.476 70.0877 110.493 70.0605 110.509L70.0595 110.508C67.7749 111.881 65.2327 112.425 62.5742 112.183C59.5353 111.907 56.9555 110.395 54.8486 108.2C52.666 106.097 51.1639 103.525 50.8886 100.498C50.6469 97.8388 51.1906 95.296 52.5634 93.0112H52.5625C52.5729 92.9932 52.5842 92.9755 52.5947 92.9575C52.6003 92.9482 52.6056 92.9385 52.6113 92.9292H52.6123C53.8972 90.7415 55.6618 88.9862 57.8603 87.7134ZM64.9843 90.0229C63.1924 89.8523 61.4855 90.2366 59.8642 91.1753L59.5644 91.355C58.0844 92.275 56.9044 93.4951 56.0244 95.0151L55.8545 95.3052C55.0395 96.7651 54.7121 98.3753 54.872 100.135C55.0427 102.013 55.9818 103.762 57.6884 105.383C59.3098 107.09 61.0592 108.029 62.9365 108.2C64.8138 108.37 66.5207 107.986 68.0566 107.047C69.5766 106.167 70.7968 104.987 71.7168 103.507L71.8965 103.208C72.8351 101.586 73.2194 99.8793 73.0488 98.0874C72.8781 96.2101 71.939 94.4607 70.2324 92.8394C68.6111 91.1327 66.8617 90.1936 64.9843 90.0229Z" fill="#332722"></path>
</svg>
`
const journalHtml = `
<div id="journal-container">
  <div id="journal-header">
    <div id="daily-rewards-btn" class="header-button">
      <svg class="icon" viewBox="0 0 128 128" fill="none">
        <path d="M58.3913 113H37.8261C31.6309 113 26.6087 107.854 26.6087 101.506V74.6861H58.3913V113Z" fill="#F7F0E7" />
        <path d="M101.391 101.506C101.391 107.854 96.3691 113 90.1739 113H67.7391V74.6861H101.391V101.506Z" fill="#F7F0E7" />
        <path d="M58.3913 67.0233H24.7391C22.6741 67.0233 21 65.3079 21 63.1919V53.6135C21 51.4974 22.6741 49.7821 24.7391 49.7821H58.3913V67.0233Z" fill="#F7F0E7" />
        <path d="M103.261 49.7821C105.326 49.7821 107 51.4974 107 53.6135V63.1919C107 65.3079 105.326 67.0233 103.261 67.0233H67.7391V49.7821H103.261Z" fill="#F7F0E7" />
        <path d="M77.087 33.3775C77.087 32.2404 77.5799 31.1621 78.4324 30.4341L94.291 16.8925C96.5572 14.9574 100.016 16.3477 100.393 19.3456L102.717 37.7976C103.005 40.0893 101.263 42.1193 99.0083 42.1193H80.8261C78.761 42.1193 77.087 40.4039 77.087 38.2879V33.3775Z" fill="#F7F0E7" />
        <path d="M49.0435 33.3775C49.0435 32.2404 48.5506 31.1621 47.6981 30.4341L31.8395 16.8925C29.5732 14.9574 26.1149 16.3477 25.7373 19.3456L23.4138 37.7976C23.1252 40.0893 24.8671 42.1193 27.1222 42.1193H45.3043C47.3694 42.1193 49.0435 40.4039 49.0435 38.2879V33.3775Z" fill="#F7F0E7" />
        <path d="M54.6522 28.7094C54.6522 26.5934 56.3262 24.878 58.3913 24.878H67.7391C69.8042 24.878 71.4783 26.5934 71.4783 28.7094V38.2879C71.4783 40.4039 69.8042 42.1193 67.7391 42.1193H58.3913C56.3262 42.1193 54.6522 40.4039 54.6522 38.2879V28.7094Z" fill="#F7F0E7" />
      </svg>
      ${exclamationIcon}
    </div>
    <hr class="divider">
    <div id="daily-quest-btn" class="header-button selected">
      <svg class="icon" viewBox="0 0 128 128" fill="none">
        <path d="M52.2737 21.5066C50.8809 21.5066 49.7477 21.0416 48.8742 20.1115C48.0007 19.1823 47.5639 18.0369 47.5639 16.6754C47.5639 15.3147 48.0007 14.1953 48.8742 13.3172C49.7477 12.4391 50.8809 12 52.2737 12H75.6118C77.0054 12 78.1385 12.4387 79.0113 13.316C79.8848 14.1934 80.3216 15.3269 80.3216 16.7167C80.3216 18.0774 79.8848 19.2159 79.0113 20.1322C78.1385 21.0485 77.0054 21.5066 75.6118 21.5066H52.2737ZM63.9382 75.1101C65.2683 75.1101 66.3843 74.66 67.2861 73.7597C68.1879 72.8595 68.6388 71.7443 68.6388 70.4141V53.2335C68.6388 51.9033 68.189 50.7881 67.2895 49.8878C66.3908 48.9876 65.2767 48.5374 63.9473 48.5374C62.6179 48.5374 61.5019 48.9876 60.5994 49.8878C59.6976 50.7881 59.2467 51.9033 59.2467 53.2335V70.4141C59.2467 71.7443 59.6965 72.8595 60.596 73.7597C61.4947 74.66 62.6088 75.1101 63.9382 75.1101ZM63.9164 116C57.7894 116 52.0557 114.842 46.7152 112.525C41.3747 110.208 36.7065 107.058 32.7107 103.076C28.7156 99.0928 25.5727 94.4341 23.2819 89.0997C20.9912 83.7661 19.8458 78.0392 19.8458 71.9191C19.8458 65.7998 20.9946 60.0695 23.2923 54.7282C25.5899 49.3862 28.7362 44.7104 32.7313 40.7008C36.7271 36.692 41.3953 33.5216 46.7358 31.1896C52.0763 28.8576 57.8119 27.6916 63.9427 27.6916C69.2115 27.6916 74.1748 28.5316 78.8326 30.2115C83.4905 31.8913 87.6138 34.2966 91.2027 37.4273L94.7533 33.8767C95.746 32.884 96.8913 32.3877 98.1894 32.3877C99.4875 32.3877 100.633 32.9031 101.626 33.9339C102.618 34.9648 103.115 36.1292 103.115 37.4273C103.115 38.7254 102.618 39.8708 101.626 40.8634L98.1894 44.2996C101.015 47.5066 103.382 51.3627 105.291 55.8678C107.2 60.373 108.154 65.7181 108.154 71.9031C108.154 78.0392 106.994 83.7814 104.672 89.1295C102.351 94.4777 99.187 99.1382 95.1805 103.111C91.174 107.083 86.4933 110.224 81.1382 112.534C75.7832 114.845 70.0426 116 63.9164 116Z" fill="#F7F0E7" />
      </svg>
      ${exclamationIcon}
    </div>
    <hr class="divider">
    <div id="avatar-customization-btn" class="header-button">
      <svg class="icon" viewBox="0 0 140 132" fill="none">
        <path d="M80.091 71.1154C80.5391 71.1611 80.8887 71.5398 80.8887 72V80C80.8887 88.8365 73.7253 96 64.8887 96C56.0522 96 48.8887 88.8365 48.8887 80V72C48.8887 71.5091 49.2867 71.1111 49.7776 71.1111H79.9998L80.091 71.1154Z" fill="#F7F0E7" />
        <path fill-rule="evenodd" clip-rule="evenodd" d="M76.7359 40C76.2531 43.1503 76.5449 46.4624 78.0302 49.3863C79.6471 52.5691 82.5911 55.0253 86.4399 55.704C89.4786 56.2397 92.1734 55.6442 94.4156 54.335C93.9893 63.0378 95.1667 74.7089 101.135 92.0599C101.264 92.4362 101.333 96.0898 101.333 96.4852V102.607C101.333 104.631 99.6188 106.272 97.5042 106.272C97.5042 106.272 77.0841 108.444 63.9998 108.444C50.9156 108.444 30.4955 106.272 30.4955 106.272C28.3808 106.272 26.6666 104.631 26.6665 102.607V96.4852C26.6665 96.0898 26.7358 92.4362 26.8644 92.0599C33.1873 73.6788 34.1328 61.6722 33.4912 52.8159C36.0599 55.1284 39.4962 56.417 43.5406 55.704C47.3894 55.0253 50.3334 52.5691 51.9504 49.3863C53.4357 46.4624 53.7275 43.1503 53.2446 40H76.7359ZM49.7776 65.7778C46.3412 65.7778 43.5554 68.5635 43.5554 72V80C43.5554 91.7821 53.1067 101.333 64.8887 101.333C76.6708 101.333 86.2221 91.7821 86.2221 80V72C86.2221 68.5635 83.4363 65.7778 79.9998 65.7778H49.7776Z" fill="#F7F0E7" />
        <path d="M46.1726 40.8055C46.9268 45.0831 45.2069 48.1889 42.3063 48.7005L42.0337 48.7396C39.2209 49.0669 36.3989 46.8018 35.6682 42.658C35.663 42.6341 35.454 41.6778 35.1231 40.1475C35.4652 40.0515 35.8286 40 36.2073 40H45.9972C46.1066 40.5024 46.1691 40.7897 46.1726 40.8055Z" fill="#F7F0E7" />
        <path d="M91.7924 40C92.9303 40 93.9292 40.4676 94.6292 41.1996C94.4328 42.1046 94.3162 42.6402 94.3123 42.658C93.5817 46.8018 90.7597 49.0669 87.9469 48.7396L87.6743 48.7005C84.7737 48.1889 83.0537 45.0831 83.808 40.8055C83.8115 40.7897 83.874 40.5024 83.9833 40H91.7924Z" fill="#F7F0E7" />
        <path d="M31.1109 115.972C31.1109 113.853 32.9443 112.2 35.0529 112.409C41.6756 113.066 55.2546 114.286 64.8887 114.286C74.5228 114.286 88.1018 113.066 94.7245 112.409C96.8332 112.2 98.6665 113.853 98.6665 115.972V122.532C98.6665 124.343 97.313 125.863 95.5103 126.045C89.2327 126.678 74.9216 128 64.8887 128C54.8559 128 40.5448 126.678 34.2671 126.045C32.4644 125.863 31.1109 124.343 31.1109 122.532V115.972Z" fill="#F7F0E7" />
        <path d="M29.6042 7.37996C29.3929 6.18203 29.9616 5.13823 30.7947 5.15503C31.9343 5.17802 33.4603 5.15897 34.5929 4.95926C35.7255 4.75955 37.166 4.25553 38.229 3.84416C39.0062 3.54341 39.8976 4.32978 40.1088 5.52771C40.1088 5.52771 40.3045 11.3866 41.4924 18.1234C42.6802 24.8601 46.1726 40.8055 46.1726 40.8055C46.9268 45.0831 45.2069 48.1889 42.3063 48.7005C39.4055 49.212 36.4225 46.9356 35.6682 42.658C35.6682 42.658 32.1756 26.7123 30.9877 19.9756C29.7999 13.2389 29.6042 7.37996 29.6042 7.37996Z" fill="#F7F0E7" />
        <path d="M100.376 7.37996C100.588 6.18203 100.019 5.13823 99.1858 5.15503C98.0462 5.17802 96.5202 5.15897 95.3876 4.95926C94.255 4.75955 92.8146 4.25553 91.7515 3.84416C90.9744 3.54341 90.083 4.32978 89.8718 5.52771C89.8718 5.52771 89.6761 11.3866 88.4882 18.1234C87.3003 24.8601 83.808 40.8055 83.808 40.8055C83.0537 45.0831 84.7737 48.1889 87.6743 48.7005C90.5751 49.212 93.5581 46.9356 94.3123 42.658C94.3123 42.658 97.805 26.7123 98.9928 19.9756C100.181 13.2389 100.376 7.37996 100.376 7.37996Z" fill="#F7F0E7" />
      </svg>
    </div>
    <hr class="divider">
    <div id="share-code-btn" class="header-button">
      <svg class="icon" viewBox="0 0 140 132" fill="none">
        <g clip-path="url(#clip0_3327_36114)">
          <path fill-rule="evenodd" clip-rule="evenodd" d="M76.9419 101.72L38.8048 80.2654C35.67 82.6705 31.7581 84.1182 27.5048 84.1636C17.0647 84.2755 8.49547 75.8975 8.38074 65.4664C8.26593 55.0353 16.6488 46.4758 27.0889 46.364C31.106 46.321 34.846 47.5349 37.9341 49.639L76.1913 27.017C75.9758 25.9096 75.8569 24.7676 75.8441 23.5997C75.7293 13.1687 84.1122 4.60918 94.552 4.49751C104.992 4.3858 113.561 12.7637 113.677 23.1945C113.791 33.6259 105.408 42.1853 94.9682 42.2971C89.8952 42.3514 85.2639 40.4011 81.8297 37.1848L45.1107 58.8973C45.8022 60.8256 46.1892 62.8993 46.213 65.0613C46.2336 66.9417 45.9782 68.7614 45.4843 70.4815L82.2639 91.1728C85.6403 87.7927 90.292 85.6794 95.4448 85.624C105.885 85.5126 114.454 93.8906 114.569 104.321C114.684 114.753 106.301 123.312 95.8608 123.424C85.4207 123.536 76.8515 115.158 76.7367 104.726C76.7257 103.705 76.7958 102.7 76.9419 101.72Z" fill="#F7F0E7" />
        </g>
        <defs>
          <clipPath id="clip0_3327_36114">
            <rect width="128" height="128" fill="white" />
          </clipPath>
        </defs>
      </svg>
    </div>
    <hr class="divider">
    <div id="close-btn-container" class="header-button">
      <div id="close-btn" class="button">
        <svg viewBox="0 0 128 128" fill="none">
        <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8" />
        </svg>
      </div>
    </div>
  </div>
  <div id="journal-body">
    <div id="journal-daily-rewards-container" class="ui-container"></div>
    <div id="journal-daily-quest-container" class="ui-container"></div>
    <div id="journal-show-code-container" class="ui-container"></div>
  </div>
</div>

`
const journalStyle = `
#ui-journal-modal {
  position: absolute;
  
  left: 50%;
  width: 1065px;
  height: 832px;
  pointer-events: all;
}

@media (orientation: landscape) {
  #ui-journal-modal {
    top: 50%;;
  }  
  
  #ui-journal-modal #journal-header #close-btn {
    height: 56px;
    width: 56px;
  }
}
  
@media (orientation: portrait) {
  #ui-journal-modal {
    top: 25%;
  }

  #journal-container #journal-header #close-btn {
    height: 88px;
    width: 88px;
  }
}

#journal-container .disabled {
  display: none !important;
}

#journal-container #journal-header {
  display: flex;
  flex-directionL: column;
  width: 100%;
  height: 112px;
  background: #358747;
  border-radius: 20px 20px 0px 0px;
  pointer-events: all;
}

#journal-container #journal-body {
  display: flex;
  justify-content: center;
  align-items: center;
}

#journal-container #journal-body .ui-container {
  justify-content: center;
  align-items: center;
}

#journal-container #journal-body #journal-daily-rewards-container,
#journal-container #journal-body #journal-daily-quest-container {
  width: 95%;
  height: 95%;
}

#journal-container #journal-body #journal-show-code-container {
  width: 90%;
  height: 90%;
}

#journal-container #journal-header #daily-rewards-btn {
  width: 233.25px;
  height: 112px;
  border-radius: 20px 0px 0px 0px;
}

#journal-container #journal-header #daily-rewards-btn {
  width: 233.25px;
  height: 112px;
}

#journal-container #journal-header #daily-quest-btn {
  width: 233.25px;
  height: 112px;
}

#journal-container #journal-header #avatar-customization-btn {
  width: 233.25px;
  height: 112px;
}

#journal-container #journal-header #share-code-btn {
  width: 233.25px;
  height: 112px;
}

#journal-container #journal-header #close-btn-container {
  width: 112px;
  height: 112px;
}

#journal-container #journal-header #close-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--red-gradient);
  cursor: pointer;
  border: 2px solid var(--Red-600, #a2453a);
  border-radius: 16px;
  box-shadow: var(--button-shadows-red);
  color: var(--brown-100);
  z-index: 1;
  padding: 6px;
  box-sizing: border-box;
}

#journal-container #journal-header #close-btn svg {
  width: 80px;
  height: 80px;
  display: block;
}

#journal-container #journal-header .divider {
  position: relative;
  top: 9%;
  height: 75px;
  border-color: #286535;
}

#journal-container #journal-header .header-button {
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}

#journal-container #journal-header .header-button .icon {
  width: 72px;
  height: 72px;
  stroke-width: 16px;
  stroke: #286535;
  paint-order: stroke;
}

#journal-container #journal-header .header-button .exclamation-icon {
  position: absolute;
  top: 0px;
  width: 72px;
}  

#journal-container #journal-header #daily-quest-btn .exclamation-icon {
  left: 350px;
}

#journal-container #journal-header #daily-rewards-btn .exclamation-icon {
  left: 110px;
}

#journal-container #journal-header .selected {
  background: #68BA7A;
  border-style: solid;
  border-width: 6px 6px 0px 6px;
  border-color: #F7F0E7;
}

#journal-container #journal-body {
  width: 100%;
  height: 720px;
  background: #824F2F;
  border-radius: 0px 0px 20px 20px;
}
`
let game;

const journalUi = {
  main: undefined,
  dailyRewardsBtn: undefined,
  dailyRewardsExclamation: undefined,
  dailyQuestBtn: undefined,
  dailyQuestExclamation: undefined,
  avatarCustomizationBtn: undefined,
  shareCodeBtn: undefined,
  closeBtn: undefined,
  dailyRewardsContainer: undefined,
  dailyQuestContainer: undefined,
  shareCodeContainer: undefined,
}

let isJournalOpen = false;
let isSelectedUi = undefined;
const isOpen = {
  dailyRewards: false,
  dailyQuest: false,
  shareCode: false,
};

this.init = function (_game) {
  game = _game;
}

this.onStart = function () {
  setupEventListeners();
}

this.onStop = function () {
  removeEventListeners();
}

function setupEventListeners() {
  EventBus.instance.subscribe("login.success", onLoginSuccess);
  EventBus.instance.subscribe("toggle-journal", toggleJournal);
  EventBus.instance.subscribe('toggle-exclamation-icon', toggleExclamationIcon);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("login.success", onLoginSuccess);
  EventBus.instance.unsubscribe("toggle-journal", toggleJournal);

  journalUi?.dailyRewardsBtn?.removeEventListener("click", onDailyRewardsClick);
  journalUi?.dailyQuestBtn?.removeEventListener("click", onDailyQuestClick);
  journalUi?.avatarCustomizationBtn?.removeEventListener("click", onAvatarCustomizationClick);
  journalUi?.shareCodeBtn?.removeEventListener("click", onShareCodeClick);
  journalUi?.closeBtn?.removeEventListener("click", onCloseBtnClicked);
}

function onLoginSuccess(event, data) {
  requestAnimationFrame(() => {
    drawUI();
  });
}

function toggleJournal(event, data) {
  if (!isJournalOpen) openUi();
  else closeUi();
}

function toggleExclamationIcon(event, data) {
  const { tab, enable } = data;

  switch (tab) {
    case 'dailyQuest':
      if ( !journalUi?.dailyQuestExclamation ) return;

      if (enable) journalUi.dailyQuestExclamation.classList.remove('disabled');
      else journalUi.dailyQuestExclamation.classList.add('disabled');
      break;
    case 'dailyRewards':
      if ( !journalUi?.dailyRewardsExclamation ) return;

      if (enable) journalUi.dailyRewardsExclamation.classList.remove('disabled');
      else journalUi.dailyRewardsExclamation.classList.add('disabled');
      break;
    default:
      break;
  }
}

function drawUI() {

  if (journalUi?.main) return;

  const element = document.createElement('div');
  element.id = "ui-journal-modal";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = journalHtml;

  journalUi.main = element;
  journalUi.main.addEventListener("pointerenter", () => {
    globalThis.hoverUi = journalUi.main.id;
  });

  journalUi.main.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  journalUi.dailyRewardsBtn = journalUi.main.querySelector("#daily-rewards-btn");
  journalUi.dailyRewardsBtn.addEventListener("click", onDailyRewardsClick);
  journalUi.dailyRewardsExclamation = journalUi.dailyRewardsBtn.querySelector(".exclamation-icon");

  journalUi.dailyQuestBtn = journalUi.main.querySelector("#daily-quest-btn");
  journalUi.dailyQuestBtn.addEventListener("click", onDailyQuestClick);
  journalUi.dailyQuestExclamation = journalUi.dailyQuestBtn.querySelector(".exclamation-icon");

  journalUi.avatarCustomizationBtn = journalUi.main.querySelector("#avatar-customization-btn");
  journalUi.avatarCustomizationBtn.addEventListener("click", onAvatarCustomizationClick);

  journalUi.shareCodeBtn = journalUi.main.querySelector("#share-code-btn");
  journalUi.shareCodeBtn.addEventListener("click", onShareCodeClick);

  journalUi.closeBtn = journalUi.main.querySelector("#close-btn");
  journalUi.closeBtn.addEventListener("click", onCloseBtnClicked);

  journalUi.dailyRewardsContainer = journalUi.main.querySelector("#journal-daily-rewards-container");
  journalUi.dailyQuestContainer = journalUi.main.querySelector("#journal-daily-quest-container");
  journalUi.shareCodeContainer = journalUi.main.querySelector("#journal-show-code-container");

  globalThis.registerHudElement('ui-daily-quest', element, { isHorizontalCentered: true, isVerticalCentered: true, anchor: "left top" });

  const style = document.createElement("style");
  style.id = "journal-style";
  style.textContent = journalStyle;
  document.head.appendChild(style);

  closeUi();
}

function onDailyRewardsClick(event) {
  unselectAll();
  select(journalUi.dailyRewardsBtn);
  journalUi.dailyRewardsContainer.style.display = "flex";
  EventBus.instance.send("display-daily-rewards", { parent: journalUi.dailyRewardsContainer, mode: 'journal' });
  isOpen.dailyRewards = true;
}

function onDailyQuestClick(event) {
  unselectAll();
  select(journalUi.dailyQuestBtn);
  journalUi.dailyQuestContainer.style.display = "flex";
  EventBus.instance.send("display-daily-quest", { toggle: true, parent: journalUi.dailyQuestContainer, mode: 'journal' });
  isOpen.dailyQuest = true;
}

function onAvatarCustomizationClick(event) {
  unselectAll();
  closeUi();
  EventBus.instance.send("toggle-avatar-customization", { toggle: true });
}

function onShareCodeClick(event) {
  unselectAll();
  select(journalUi.shareCodeBtn);
  journalUi.shareCodeContainer.style.display = "flex";
  const inviteCode = game.multiplayerState?.getInviteCode?.() ?? "Not Available in Single Player";
  const data = { parent: journalUi.shareCodeContainer, mode: 'journal' };
  globalThis.showInviteLinkModal(inviteCode, data);
  isOpen.shareCode = true;
}

function onCloseBtnClicked(event) {
  closeUi();
}

function openUi() {
  if (!journalUi?.main) return;
  journalUi.main.style.display = "block";
  isJournalOpen = true;
  EventBus.instance.send("toggle-hud", { enable: false });

  if (isSelectedUi) {
    isSelectedUi.click();
  } else {
    journalUi.dailyQuestBtn.click();
  }
}

function closeUi() {
  if (!journalUi?.main) return;
  journalUi.main.style.display = "none";
  isJournalOpen = false;
  EventBus.instance.send("toggle-hud", { enable: true });

  if (isOpen.dailyRewards) {
    journalUi.dailyRewardsContainer.style.display = "none";
    EventBus.instance.send("hide-daily-rewards");
    isOpen.dailyRewards = false;
  }

  if (isOpen.dailyQuest) {
    journalUi.dailyQuestContainer.style.display = "none";
    EventBus.instance.send("display-daily-quest", { toggle: false });
    isOpen.dailyQuest = false;
  }

  if (isOpen.shareCode) {
    journalUi.shareCodeContainer.style.display = "none";
    globalThis.hideInviteLinkModal();
    isOpen.shareCode = false;
  }
}

function select(buttonUi) {
  if (!buttonUi) return;
  buttonUi.classList.add('selected');
  isSelectedUi = buttonUi;
}

function unselect(buttonUi) {
  if (!buttonUi) return;
  buttonUi.classList.remove('selected');
  isSelectedUi = undefined;
}

function unselectAll() {
  journalUi.dailyRewardsBtn.classList.remove('selected');
  journalUi.dailyRewardsContainer.style.display = "none";

  journalUi.dailyQuestBtn.classList.remove('selected');
  journalUi.dailyQuestContainer.style.display = "none";

  journalUi.avatarCustomizationBtn.classList.remove('selected');

  journalUi.shareCodeBtn.classList.remove('selected');
  journalUi.shareCodeContainer.style.display = "none";
}