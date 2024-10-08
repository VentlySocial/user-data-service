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
    }
  
    return '';
  }