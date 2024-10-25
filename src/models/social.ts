export interface Social {
    type: string;
    username: string;
}

export function getSocialType(platform: string): number {
    switch (platform) {
      case 'twitter':
        return 1;
      case 'instagram':
        return 2;
      case 'facebook':
        return 3;
      case 'linkedin':
        return 4;
      case 'tiktok':
        return 5;
      case 'youtube':
        return 6;
      case 'website':
        return 7;
    }
  
    return 0;
  };
  
  export function getSocialPlatform(socialTypeId: number): string {
    switch (socialTypeId) {
      case 1:
        return 'twitter';
      case 2:
        return 'instagram';
      case 3:
        return 'facebook';
      case 4:
        return 'linkedin';
      case 5:
        return 'tiktok';
      case 6:
        return 'youtube';
      case 7:
        return 'website';
    }
  
    return '';
  }
