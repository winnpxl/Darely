import { afterEach, expect, it, vi } from 'vitest';
import { notificationService } from './notificationService';
afterEach(()=>vi.unstubAllGlobals());
it('fetches the server key and sends the subscription envelope expected by the backend',async()=>{
 vi.stubGlobal('btoa',(value:string)=>Buffer.from(value,'binary').toString('base64'));
 const subscription={endpoint:'https://example.com/push',getKey:()=>new Uint8Array([1,2]).buffer};
 const registration={active:{},pushManager:{getSubscription:vi.fn().mockResolvedValue(subscription)}};
 vi.stubGlobal('navigator',{serviceWorker:{getRegistration:vi.fn().mockResolvedValue(registration)}});
 vi.stubGlobal('PushManager',class {});
 vi.stubGlobal('Notification',{permission:'granted'});
 const fetchMock=vi.fn().mockResolvedValueOnce({ok:true,json:async()=>({enabled:true,publicKey:'public-key'})}).mockResolvedValueOnce({ok:true});
 vi.stubGlobal('fetch',fetchMock);
 expect(await notificationService.subscribe()).toBe(true);
 expect(fetchMock.mock.calls[0][0]).toBe('/api/notifications/config');
 expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({subscription:{endpoint:subscription.endpoint,keys:{p256dh:'AQI=',auth:'AQI='}}});
});
