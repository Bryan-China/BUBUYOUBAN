import { useState, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCreateActivity, getListActivitiesQueryKey,
  type UserProfile,
} from '@workspace/api-client-react';
import { speak } from '../utils/tts';

declare global {
  interface Window { AMap: any; }
}

interface Props {
  user: UserProfile;
  onPublished: () => void;
}

export default function PublishTab({ user, onPublished }: Props) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'hard'>('easy');
  const [distance, setDistance] = useState('5');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [lng, setLng] = useState<number | undefined>();
  const [lat, setLat] = useState<number | undefined>();
  const [geoStatus, setGeoStatus] = useState<'idle' | 'locating' | 'located' | 'failed'>('idle');
  const [error, setError] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const geocoderRef = useRef<any>(null);
  const geoSeqRef = useRef(0);

  const createMutation = useCreateActivity();

  function placeMarker(targetLng: number, targetLat: number) {
    const map = mapInstRef.current;
    if (!map) return;
    map.setZoomAndCenter(15, [targetLng, targetLat]);
    if (markerRef.current) markerRef.current.setPosition([targetLng, targetLat]);
    else {
      markerRef.current = new window.AMap.Marker({ position: [targetLng, targetLat] });
      markerRef.current.setMap(map);
    }
  }

  function clearMarker() {
    if (markerRef.current) { markerRef.current.setMap(null); markerRef.current = null; }
  }

  useEffect(() => {
    speak('发布陪跑场次，请填写场次信息');
    if (!mapRef.current || !window.AMap) return;
    let map: any;
    const onClick = (e: any) => {
      // 手动点选优先：使后续/在途的地理编码结果失效
      geoSeqRef.current += 1;
      const { lng: clickLng, lat: clickLat } = e.lnglat;
      setLng(clickLng);
      setLat(clickLat);
      setGeoStatus('located');
      placeMarker(clickLng, clickLat);
    };
    try {
      map = new window.AMap.Map(mapRef.current, {
        zoom: 12,
        center: [116.3975, 39.9087],
        mapStyle: 'amap://styles/fresh',
      });
      mapInstRef.current = map;
      if (window.AMap.Geocoder) geocoderRef.current = new window.AMap.Geocoder({ city: '全国' });
      map.on('click', onClick);
    } catch {}
    return () => {
      try {
        if (map) { map.off('click', onClick); map.destroy(); }
      } catch {}
      mapInstRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 自动地理编码：输入地址后自动定位到地图坐标
  useEffect(() => {
    const addr = location.trim();
    // 地址变化即视坐标为过期，避免地址与坐标不一致
    const seq = ++geoSeqRef.current;
    setLng(undefined);
    setLat(undefined);
    clearMarker();
    if (!addr) { setGeoStatus('idle'); return; }
    if (!geocoderRef.current) { setGeoStatus('failed'); return; }
    setGeoStatus('locating');
    const timer = setTimeout(() => {
      geocoderRef.current.getLocation(addr, (status: string, result: any) => {
        // 仅接受最新一次请求的结果（忽略过期/被手动点选覆盖的回调）
        if (seq !== geoSeqRef.current) return;
        if (status === 'complete' && result.geocodes?.length) {
          const loc = result.geocodes[0].location;
          setLng(loc.lng);
          setLat(loc.lat);
          setGeoStatus('located');
          placeMarker(loc.lng, loc.lat);
        } else {
          setLng(undefined);
          setLat(undefined);
          clearMarker();
          setGeoStatus('failed');
        }
      });
    }, 700);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  function resetForm() {
    setTitle('');
    setDifficulty('easy');
    setDistance('5');
    setDate('');
    setLocation('');
    setLng(undefined);
    setLat(undefined);
    setGeoStatus('idle');
    geoSeqRef.current += 1;
    clearMarker();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim() || !date || !location.trim()) {
      setError('请填写所有必填项');
      return;
    }
    if (user.role !== 'volunteer') {
      setError('只有志愿者可以发布场次');
      return;
    }
    createMutation.mutate(
      { data: { title, difficulty, distance: Number(distance), date, location, lng, lat } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey() });
          speak(`场次「${title}」已发布成功`);
          resetForm();
          onPublished();
        },
        onError: () => { setError('发布失败，请稍后再试'); speak('发布失败，请稍后再试'); },
      },
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">发布陪跑场次</h1>
        <p className="text-sm text-gray-500 mt-0.5">创建一个新的陪跑场次，等待视障跑者报名</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">场次标题 *</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="如：奥森晨跑陪跑"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">难度</label>
            <div className="flex gap-2">
              {(['easy', 'hard'] as const).map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2 rounded-lg border text-xs font-medium transition-all ${
                    difficulty === d
                      ? d === 'easy' ? 'border-green-400 bg-green-50 text-green-600' : 'border-red-400 bg-red-50 text-red-500'
                      : 'border-gray-200 text-gray-500'
                  }`}
                >
                  {d === 'easy' ? '🟢 轻松' : '🔴 挑战'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">距离 (km) *</label>
            <input
              type="number"
              value={distance}
              onChange={e => setDistance(e.target.value)}
              min="1"
              max="100"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">场次日期 *</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">集合地点 *</label>
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="如：奥林匹克森林公园南门"
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            required
          />
          {geoStatus === 'locating' && <p className="text-xs text-gray-400 mt-1">正在自动定位地址…</p>}
          {geoStatus === 'located' && <p className="text-xs text-green-500 mt-1">✓ 已自动定位到地图</p>}
          {geoStatus === 'failed' && <p className="text-xs text-amber-500 mt-1">未能识别该地址，可在地图上点选集合点</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            集合点地图
            {lng && lat && <span className="ml-2 text-xs text-green-500">✓ 已定位</span>}
          </label>
          <div ref={mapRef} className="h-40 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center text-gray-400 text-sm">
            地图加载中…
          </div>
          <p className="text-xs text-gray-400 mt-1">输入集合地点后自动定位；如有偏差可点击地图微调</p>
        </div>

        {error && (
          <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-lg">{error}</p>
        )}

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
        >
          {createMutation.isPending ? '发布中…' : '发布场次'}
        </button>
      </form>
    </div>
  );
}
