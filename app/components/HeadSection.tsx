"use client"
import Image from "next/image"
import { CSSProperties, MouseEventHandler, useCallback, useEffect, useState } from "react"
import { useWindowSizeContext } from "../hooks/hook"
import dynamic from "next/dynamic"

interface BannerItem {
    tagName: "img" | "video",
    opacity: Array<string>,
    transform: Array<number>,
    blur: number,
    width: number,
    height: number,
    src: string,
    a: number,
    g?: number,
    f?: number,
    deg?: number
}

export default function HeadSection() {
    const { width } = useWindowSizeContext()
    const [ compensate, setCompensate ] = useState(width > 1650 ? width / 1650 : 1)
    const [ bannerList, setBannerList] = useState<Array<{ tag: string; data: Array<BannerItem> }>>([])
    const [ currentBanner, setCurrentBanner] = useState<Array<BannerItem>| undefined>(undefined)
    const [ tagList ] = useState([
        'moonlight-beach',
        'sea-airport',
        'aurora-snow',
        'rabbit-moon',
    ])
    const [layers, setLayers] = useState<NodeListOf<HTMLDivElement> | undefined>(undefined)
    const [initX, setInitX] = useState(0)
    const [moveX, setMoveX] = useState(0)
    const [startTime, setStartTime] = useState(0)

    const bannerSwitch = useCallback((tag: string) => {
        const matched = bannerList.find(item => item.tag === tag)
        if (matched) {
            setCurrentBanner(matched.data)
        }
    }, [bannerList])

    const fetchAllBanners = useCallback(async () => {
        try {
            const promises = tagList.map(async (tag) => {
                const response = await fetch(`/vc/${tag}/data.json?r=${Math.random()}`)
                
                if (!response.ok) {
                    console.error(`文件不存在：${tag}`)
                }
                
                const data = await response.json()
                const tagName = tag.split('-').map(item => item.charAt(0).toLocaleUpperCase() + item.substring(1)).join(' ')
                return { tag: tagName, data }
            })

            const results = await Promise.all(promises)
            console.log(results);
            
            setBannerList(results)
            setCurrentBanner(results[0].data)
        } catch {}
    }, [tagList])

    useEffect(() => {
        fetchAllBanners()
    }, [fetchAllBanners])

    useEffect(() => {
        setCompensate(width > 1650 ? width / 1650 : 1)
    }, [width])
    
    useEffect(() => {
        setLayers(document.querySelectorAll(".layer") as NodeListOf<HTMLDivElement>)
    }, [currentBanner])

    useEffect(() => {
        window.blur = leave
        return () => {
            window.blur = () => {}
        }
    }, [])

    

    const mouseEnter: MouseEventHandler = (e) => {
        setInitX(e.pageX)
    }
    const mousemove: MouseEventHandler = (e) => {
        setMoveX(e.pageX - initX)
        requestAnimationFrame(mouseMove)
    }

    function mouseMove() {
        animate()
    }
    function leave() {
        setStartTime(0)
        requestAnimationFrame(homing)
    }

    function homing(timestamp: number) {
        !startTime && (setStartTime(timestamp))
        const elapsed = timestamp - startTime
        const progress = Math.min(elapsed / 300, 1)
        animate(progress)
        progress < 1 && requestAnimationFrame(homing)
    }

    const lerp = (start: number, end: number, amt: number) => (1 - amt) * start + amt * end; 

    function animate(progress?: number) {
        if (!layers || !currentBanner || !layers.length) return
        const isHoming = typeof progress === "number"
        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i]
            const item = currentBanner[i]
            let m = new DOMMatrix(item.transform);
            let move = moveX * item.a; 
            let s = item.f ? item.f * moveX + 1 : 1; 
            let g = moveX * (item.g || 0); 
            if (isHoming) {
                // 回正时处理
                m.e = lerp(
                    moveX * item.a + item.transform[4],
                    item.transform[4],
                    progress
                );
                move = 0;
                s = lerp(item.f ? item.f * moveX + 1 : 1, 1, progress);
                g = lerp(item.g ? item.g * moveX : 0, 0, progress);
            }
            m = m.multiply(new DOMMatrix([m.a * s, m.b, m.c, m.d * s, move, g]));
            if (item.deg) {
                // 有旋转角度
                const deg = isHoming
                    ? lerp(item.deg * moveX, 0, progress)
                    : item.deg * moveX;
                m = m.multiply(
                    new DOMMatrix([
                    Math.cos(deg),
                    Math.sin(deg),
                    -Math.sin(deg),
                    Math.cos(deg),
                    0,
                    0,
                    ])
                );
            }
            if (item.opacity) {
                // 有透明度变化
                layer.style.opacity =
                    (isHoming && moveX > 0
                    ? lerp(Number(item.opacity[1]), Number(item.opacity[0]), progress)
                    : lerp(
                        Number(item.opacity[0]),
                        Number(item.opacity[1]),
                        (moveX / window.innerWidth) * 2
                        )).toString()
            }
            (layer.children[0] as HTMLImageElement | HTMLVideoElement).style.transform = m.toString(); // 应用所有变换效果
        }
    }

    if (!bannerList.length || !currentBanner) {
        return null
    }

    return (
        <div>
            <div className="flex justify-evenly">
                { bannerList.map((item, index) => {
                    return (
                        <button
                            key={'banner-item-' + index}
                            className="px-6 inline-block py-3 w-full sm:w-fit cursor-pointer hover:bg-slate-200 text-white"
                            onClick={() => bannerSwitch(item.tag)}
                        >
                            {item.tag}
                        </button>
                    )
                })}
            </div>
            <div className="relative z-0 flex justify-center my-0 mx-auto min-w-[1000px] h-[9.375vw] min-h-[155px] bg-[#e3e5e7] bg-position-[center_0] bg-cover bg-no-repeat">
                <div 
                    className="animated-banner"
                    onMouseEnter={mouseEnter}
                    onMouseMove={mousemove}
                    onMouseLeave={leave}
                >
                    { currentBanner.map((item, index) => {
                        if (compensate !== 1) {
                            item.transform[4]= item.transform[4]*compensate
                            item.transform[5]= item.transform[5]*compensate
                        }
                        const style: CSSProperties = {
                            transform: new DOMMatrix(item.transform).toString(),
                            filter: `blur(${item.blur})px`,
                            width: `${item.width * compensate}px`,
                            height: `${item.height * compensate}px`
                        }
                        return (
                            <div className="layer" key={'vc-layer-'+index}>
                                { item.tagName === "img" 
                                    ? <Image 
                                        loading="eager"
                                        src={item.src}
                                        style={style} 
                                        alt="vc-img"
                                        height={item.height}
                                        width={item.width}
                                    />
                                    : <video
                                        loop={true}
                                        autoPlay={true}
                                        muted={true}
                                        playsInline={true}
                                        src={item.src} 
                                        style={style}
                                    />
                                }
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}