export const contractAddress = '0x16B4D28685482F951462FAD722be5781f915A9b7'

// Sepolia 테스트넷 설정
export const SEPOLIA_CHAIN_ID = 11155111

export const SEPOLIA_NETWORK = {
  chainId: '0xaa36a7', // 11155111 in hex
  chainName: 'Sepolia',
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: ['https://sepolia.infura.io/v3/'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
}
