// src/constants/wallets.js
export const WALLETS = {
  gopay: {
    id: 'gopay',
    label: 'GoPay',
    color: '#00AED6',
    bgColor: '#E6F7FB',
    logo: '/logos/gopay.png',
  },
  shopeepay: {
    id: 'shopeepay',
    label: 'ShopeePay',
    color: '#EE4D2D',
    bgColor: '#FDF0EE',
    logo: '/logos/shopeepay.png',
  },
  dana: {
    id: 'dana',
    label: 'DANA',
    color: '#118EEA',
    bgColor: '#E8F4FD',
    logo: '/logos/dana.png',
  },
  ovo: {
    id: 'ovo',
    label: 'OVO',
    color: '#4C3494',
    bgColor: '#EEEAF6',
    logo: '/logos/ovo.png',
  },
}

export const WALLET_LIST = Object.values(WALLETS)
export const WALLET_IDS = Object.keys(WALLETS)
