/**
 * Invisible SVG filters that turn flat letters into liquid chrome.
 * Used by the .liquid-chrome / .liquid-green / .liquid-sm classes in index.css.
 *
 *  #liquid-chrome     (headings)  melt the edges a little, then bevel + specular highlight
 *  #liquid-chrome-sm  (logo)      bevel + highlight only, so small text stays sharp
 */
export default function LiquidChromeDefs() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <filter id="liquid-chrome" x="-5%" y="-15%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          {/* 1. Gentle "molten" wobble on the letter edges */}
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" result="melt" />
          {/* 2. Round, puffy bevel: blur the letter shape and use it as a height map */}
          <feGaussianBlur in="melt" stdDeviation="2.2" result="height" />
          <feSpecularLighting in="height" surfaceScale="6" specularConstant="1.15" specularExponent="30" lightingColor="#ffffff" result="shine">
            <feDistantLight azimuth="225" elevation="42" />
          </feSpecularLighting>
          <feComposite in="shine" in2="melt" operator="in" result="shineOnLetters" />
          {/* 3. Add the highlight on top of the chrome-painted letters */}
          <feComposite in="melt" in2="shineOnLetters" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0" />
        </filter>

        <filter id="liquid-chrome-sm" x="-5%" y="-15%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.8" result="height" />
          <feSpecularLighting in="height" surfaceScale="3" specularConstant="1" specularExponent="24" lightingColor="#ffffff" result="shine">
            <feDistantLight azimuth="225" elevation="45" />
          </feSpecularLighting>
          <feComposite in="shine" in2="SourceGraphic" operator="in" result="shineOnLetters" />
          <feComposite in="SourceGraphic" in2="shineOnLetters" operator="arithmetic" k1="0" k2="1" k3="0.7" k4="0" />
        </filter>
      </defs>
    </svg>
  );
}
