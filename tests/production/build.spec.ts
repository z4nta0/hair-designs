


// #region Imports

import { expect       } from '@playwright/test'; // What: Expect. Why: Each check passes only when the build does what the source promises. How: This asserts on what each check reads, such as the page's preload.
import { readFileSync } from 'node:fs';          // What: Read File Sync. Why: Netlify's caching rule is read from the file itself, since vite preview never applies it. How: This reads public/_headers as text.
import { test         } from '@playwright/test'; // What: Test. Why: Each promise is its own test. How: This declares them.


import type { Route } from '@playwright/test'; // What: Route. Why: A held request is let through later. How: This types the list that keeps them.

// #endregion Imports



/**
 * build.spec.ts = Build Spec
 *
 * @summary
 * Checks what only the production build can show, in whichever engine the
 * project runs, such as the preload a build adds to the page for the logo and
 * the raw page it writes for the 404 page. The room each logo holds before its
 * file arrives is checked here too, since a page that jumps as it loads looks
 * fine once it's done. Adapted from tonys-toppers' own production suite.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const CAC_VAL_STR = 'public, max-age=31536000, immutable'; // What: Cache Value String. Why: The caching rule is checked, and the preload check answers with it. How: This is the header public/_headers gives every built asset.
const LOG_IMA_STR = 'img[src*="/assets/logo-"]';           // What: Logo Image String. Why: The bar, the hero, and the About card each show the logo. How: This selects every image drawn from the built logo.

// #endregion Constants



// #region Module Init

test( 'the page preloads the logo at high priority, fetched once and never faded in', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Logo Preload Test. Why: The hero's logo is the largest first paint, so it has to start loading with the page, a second fetch would waste the preload, and a fade would record the paint late. How: This reads the preload from the raw page, then opens the page counting requests for the logo, and checks the hero shows the preloaded file and that its entrance moves it without setting its opacity.


	const rawHtmStr = await ( await reqCotObj.get( '/' ) ).text();                                      // What: Raw HTML String. Why: The preload has to be there before any script runs. How: This fetches the root's HTML without a browser.
	const preLinArr = rawHtmStr.match( /<link(?=[^>]*rel="preload")(?=[^>]*as="image")[^>]*>/g ) ?? []; // What: Preload Link Array. Why: The page should preload one image. How: This finds every image preload.

	const fetPatArr : string[] = []; // What: Fetched Path Array. Why: A second request shows the preload wasn't reused. How: This collects the path of each logo request.


	await curPagObj.route( '**/assets/logo-*', async ( rouCurObj ) => { // What: Logo Route Call. Why: The live site lets browsers keep its assets, and without that header an engine may fetch a preloaded file again. How: This notes each request for the logo and answers it with the built file and the live site's caching.


		const resCurObj = await rouCurObj.fetch(); // What: Response Current Object. Why: The page should get the real file. How: This fetches it from the preview server.


		fetPatArr.push( new URL( rouCurObj.request().url() ).pathname ); // What: Fetched Path Push. Why: Every request is counted. How: This records the request's path.

		await rouCurObj.fulfill( { headers : { ...resCurObj.headers(), 'cache-control' : CAC_VAL_STR }, response : resCurObj } ); // What: Cached Reply Call. Why: The page should get the logo as the live site sends it. How: This answers with the file and the year-long caching.


	} );

	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The logo loads as a visitor first opens the page. How: This loads the root path.


	const herLogObj = curPagObj.locator( '#home img[fetchpriority="high"]' ); // What: Hero Logo Object. Why: The preload exists for this image. How: This finds the hero's high priority image.


	await expect( herLogObj ).toHaveJSProperty( 'complete', true ); // What: Logo Loaded Assertion. Why: Its requests are only all in once it has loaded. How: This waits until the image has finished.


	const aniProArr = await herLogObj.evaluate( ( imaCurEle ) => imaCurEle.parentElement!.getAnimations().flatMap( ( aniCurObj ) => ( aniCurObj.effect as KeyframeEffect ).getKeyframes().flatMap( ( keyCurObj ) => Object.keys( keyCurObj ) ) ) ); // What: Animated Property Array. Why: A fade would record the largest paint late. How: This lists each property the entrance around the logo sets, which its fill keeps listed after it ends. // What: Non-Null Note. Why: An element's parent can be null. How: The hero's logo always sits in its own div. // What: Type Assertion Note. Why: An animation's effect is typed as the general kind. How: A CSS animation's effect is always a keyframe effect.


	expect( preLinArr ).toHaveLength( 1 );                                                     // What: One Preload Assertion. Why: Each extra preload competes with the first paint. How: This checks the page preloads one image.
	expect( preLinArr[ 0 ] ).toContain( 'fetchpriority="high"' );                              // What: Preload Priority Assertion. Why: The logo is the largest first paint. How: This checks the preload asks for high priority.
	expect( preLinArr[ 0 ] ).toContain( `href="${ await herLogObj.getAttribute( 'src' ) }"` ); // What: Same File Assertion. Why: A preload of another file is fetched for nothing. How: This checks it names the file the hero shows.
	expect( fetPatArr ).toHaveLength( 1 );                                                     // What: Single Fetch Assertion. Why: A second request means the preload was wasted. How: This checks the logo was asked for once.
	expect( aniProArr ).toContain( 'transform' );                                              // What: Entrance Slide Assertion. Why: An empty list would pass the check below without proving anything. How: This checks the entrance moves the logo.
	expect( aniProArr ).not.toContain( 'opacity' );                                            // What: No Fade Assertion. Why: Browsers don't count a fully transparent image as painted. How: This checks the entrance never sets its opacity.


} );



for ( const widCurNum of [ 390, 1440 ] ) { // What: Width Loop. Why: The hero's panels stack on a phone, where a growing logo pushes the welcome down, and sit side by side on a desktop. How: This declares the test once per width.


	test( `every logo holds its room before it loads at ${ widCurNum.toLocaleString( 'en-US' ) }px wide`, async ( { page : curPagObj } ) => { // What: Logo Room Test. Why: PageSpeed found the hero's welcome jumping down as the logo arrived. How: This holds the logo's file back, measures every logo's box, lets the file through, and checks no box changed size.


		const logImaObj = curPagObj.locator( LOG_IMA_STR ); // What: Logo Image Object. Why: Every logo is measured. How: This finds them all.

		const helRouArr : Route[] = []; // What: Held Route Array. Why: The logo's file is let through only once the empty boxes are measured. How: This keeps each request for it, unanswered.


		const boxSizFun = () => logImaObj.evaluateAll( ( imaEleArr ) => imaEleArr.map( ( imaCurEle ) => `${ ( imaCurEle as HTMLImageElement ).offsetWidth }x${ ( imaCurEle as HTMLImageElement ).offsetHeight }` ) ); // What: Box Size Function. Why: The boxes are measured twice. How: This gives each logo's width and height, which the hero's slide doesn't change. // What: Type Assertion Note. Why: The locator's elements are typed as plain elements. How: The selector matches only images.



		await curPagObj.route( '**/assets/logo-*', ( rouCurObj ) => { helRouArr.push( rouCurObj ); } ); // What: Logo Hold Call. Why: The boxes have to be measured before the logo arrives. How: This keeps each request for it waiting.

		await curPagObj.setViewportSize( { height : 900, width : widCurNum } ); // What: Viewport Size Call. Why: The hero's layout depends on the width. How: This sizes the page.

		await curPagObj.goto( '/', { waitUntil : 'commit' } ); // What: Home Open Call. Why: The page never finishes loading while the logo is held. How: This loads the root path without waiting for its files.

		await expect( logImaObj ).toHaveCount( 3 ); // What: Logos Rendered Assertion. Why: The images exist only once the script has run. How: This waits for the bar's, the hero's, and the About card's.

		await curPagObj.evaluate( () => new Promise( ( resProFun ) => { requestAnimationFrame( () => requestAnimationFrame( resProFun ) ); } ) ); // What: Two Frame Wait. Why: The boxes are real only once the page is laid out. How: This waits two animation frames.


		const empSizArr = await boxSizFun(); // What: Empty Size Array. Why: These are the boxes before the logo arrives. How: This measures them.


		for ( const rouCurObj of helRouArr ) await rouCurObj.continue(); // What: Held Route Loop. Why: The boxes are measured again with the logo in place. How: This lets every held request through to the preview server.



		await curPagObj.unroute( '**/assets/logo-*' ); // What: Logo Unroute Call. Why: Nothing would release a request made from here on. How: This stops holding them.



		for ( const imaCurObj of await logImaObj.all() ) await expect.poll( () => imaCurObj.evaluate( ( imaCurEle ) => ( imaCurEle as HTMLImageElement ).naturalWidth ) ).toBeGreaterThan( 0 ); // What: Logo Loaded Loop. Why: The second measurement needs every logo drawn. How: This waits until each image knows its file's width. // What: Type Assertion Note. Why: The locator's element is typed as a plain element. How: The selector matches only images.



		expect( empSizArr ).toEqual( await boxSizFun() ); // What: Same Room Assertion. Why: A box that grows pushes the page down as someone starts reading. How: This checks every logo's box was its final size all along.


	} );


}



test( 'the 404 page has a raw page of its own', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Not-Found Page Test. Why: The page is served for every unknown address, so the home page's tags would mislead crawlers and put the logo ahead of the page's own first paint. How: This checks the raw page's tags, then opens it and checks it shows the 404 page.


	const rawHtmStr = await ( await reqCotObj.get( '/404.html' ) ).text(); // What: Raw HTML String. Why: The tags matter before any script runs. How: This fetches the page's HTML without a browser.


	await curPagObj.goto( '/404.html' ); // What: Page Open Call. Why: vite preview ignores Netlify's rules, so the file is opened by name. How: This loads it, an address the app's router doesn't know either.

	await expect( curPagObj ).toHaveTitle( 'Page Not Found | Hair Designs' ); // What: Not Found Title Assertion. Why: The app inside has to show the 404 page. How: This waits for its title.

	expect( rawHtmStr ).toContain( "<div id='appMouDiv'>" ); // What: App Mount Assertion. Why: An empty answer would pass the checks below without proving anything. How: This checks the raw page holds the app's mount point.
	expect( rawHtmStr ).not.toContain( 'canonical' );        // What: No Canonical Assertion. Why: The canonical names the home page. How: This checks the raw page has none.
	expect( rawHtmStr ).not.toContain( 'as="image"' );       // What: No Logo Preload Assertion. Why: The page shows the logo only small in its bar, so its own text should load first. How: This checks the raw page doesn't ask for it early.


} );



test( '_headers lets browsers keep the built assets for a year', ( { browserName : broNamStr } ) => { // What: Asset Caching Test. Why: Without the rule, a returning visitor's browser asks after every asset again. How: This reads the headers file and checks the assets folder's rule.


	test.skip( broNamStr !== 'chromium', 'This check reads a file, which is the same in every engine, so it runs in Chromium only.' ); // What: Chromium Only Skip. Why: Running a file check three times proves nothing more. How: This skips it outside the Chromium project.



	expect( readFileSync( new URL( '../../public/_headers', import.meta.url ), 'utf8' ) ).toContain( `\n/assets/*\n\tCache-Control: ${ CAC_VAL_STR }\n` ); // What: Cache Rule Assertion. Why: Each asset's name changes with its contents, so it never goes stale. How: This checks the rule covers /assets/ with a year-long, immutable cache.


} );

// #endregion Module Init


