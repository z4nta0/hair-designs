


// #region Imports

import { expect        } from '@playwright/test'; // What: Expect. Why: Each check passes only when the page says what it should. How: This asserts on what each check reads, such as the page's head.
import { fileURLToPath } from 'node:url';         // What: File URL To Path. Why: The redirects file sits two folders above this file, in public/. How: This turns its URL into a path.
import { readFileSync  } from 'node:fs';          // What: Read File Sync. Why: The redirects file is checked as written, since Netlify reads it and never serves it. How: This reads its text.
import { test          } from '@playwright/test'; // What: Test. Why: Each route and each file is its own test. How: This declares them.

// #endregion Imports



/**
 * head.spec.ts = Head Spec
 *
 * @summary
 * Checks the site's SEO setup in whichever engine the project runs. Hair
 * Designs is a real local salon, so the home page has to be findable and
 * describe it accurately: the raw page, fetched without a browser from both
 * the dev server and the production build, already carries its full title and
 * its one description, its head tags name the salon and its town, and its
 * structured data matches what the page itself shows, such as the phone
 * number. The 404 page stays out of search results under a title of its own.
 * The social preview tags are complete and point at a card of the size apps
 * expect, every icon the head links to is served, and the crawler files let
 * every crawler in and list the home page, while llms.txt sums the salon up
 * truthfully and the redirects file sends every unknown address to the 404
 * page. Adapted from tonys-toppers' own SEO suite.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

// #region ARE_TAG_OBJ

/**
 * ARE_TAG_OBJ = Area Tag Object
 *
 * @summary
 * Pairs each service area the structured data names with the tag the
 * Contact section shows for it. Every row's key is an areaServed name
 * exactly as index.html writes it, and its value is that area's tag text
 * exactly as contact.tsx writes it, so the structured data test can check
 * each area in the data against the tag that stands for it on the page,
 * where the tag leaves off the state.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const ARE_TAG_OBJ : Record< string, string > = { // What: Area Tag Object. Why: The structured data names each place with its state while the page's tags don't, so each data name needs its page tag spelled out. How: Each key is an areaServed name and each value is the tag text the page shows for it.


	'Cross Timbers, Missouri'  : 'Cross Timbers',
	'Elkton, Missouri'         : 'Elkton',
	'Galmey, Missouri'         : 'Galmey',
	'Hermitage, Missouri'      : 'Hermitage',
	'Hickory County, Missouri' : 'Hickory County',
	'Nemo, Missouri'           : 'Nemo',
	'Pittsburg, Missouri'      : 'Pittsburg',
	'Preston, Missouri'        : 'Preston',
	'Urbana, Missouri'         : 'Urbana',
	'Wheatland, Missouri'      : 'Wheatland'


};

// #endregion ARE_TAG_OBJ



const FAC_URL_STR = 'https://www.facebook.com/hairdesignscosmetology';                      // What: Facebook URL String. Why: The structured data's sameAs has to be the Facebook page the site links to. How: This is the address both are compared with.
const LIV_URL_STR = 'https://hairdesigns.hair/';                                            // What: Live URL String. Why: The live address is the one every public tag and file must name. How: This is the address they're compared with.
const PRE_URL_STR = 'http://localhost:5202/';                                               // What: Preview URL String. Why: Crawlers receive the production build, which the page minifier in vite.config.ts rewrites, not the dev server's page. How: This is the address the test config's preview server answers on.
const RED_FIL_STR = fileURLToPath( new URL( '../../public/_redirects', import.meta.url ) ); // What: Redirects File String. Why: Netlify answers an unknown address with the 404 page only through this file's rules. How: This resolves the file's path in public/.



// #region SOC_KEY_ARR

/**
 * SOC_KEY_ARR = Social Key Array
 *
 * @summary
 * Every Open Graph and Twitter tag key a complete social preview card needs,
 * per the social preview rule. Every row is one tag key the home page must
 * carry, so no row needs a comment of its own.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/

const SOC_KEY_ARR = [ // What: Social Key Array. Why: The social preview rule lists every tag a complete card needs. How: Each entry names one Open Graph or Twitter tag the page must carry.


	'og:description',
	'og:image',
	'og:image:alt',
	'og:image:height',
	'og:image:type',
	'og:image:width',
	'og:locale',
	'og:site_name',
	'og:title',
	'og:type',
	'og:url',
	'twitter:card',
	'twitter:description',
	'twitter:image',
	'twitter:image:alt',
	'twitter:title'


];

// #endregion SOC_KEY_ARR

// #endregion Constants



// #region Module Init

// #region Home Page Checks

for ( const [ souNamStr, souUrlStr ] of [ [ 'dev server', '/' ], [ 'production build', PRE_URL_STR ] ] ) { // What: Raw Source Loop. Why: The page crawlers receive is the build, rewritten by the page minifier, while the dev server's copy is what the other checks read. How: This declares the raw check once for each source.


	test( `the raw page from the ${ souNamStr } carries the full title and one description`, async ( { browserName : broNamStr, request : reqCotObj } ) => { // What: Raw Head Test. Why: Link checkers and many crawlers read the HTML without running the script, so the home page's title and description have to be in it already. How: This fetches the page as plain HTML and checks its title and description tags.


		test.skip( souUrlStr === PRE_URL_STR && broNamStr !== 'chromium', 'The built page is a file the preview serves, the same in every engine, so it is checked in Chromium only.' ); // What: Chromium Only Skip. Why: Fetching the same built file three times proves nothing more. How: This skips the build's check outside Chromium.



		const rawTexStr = await ( await reqCotObj.get( souUrlStr ) ).text(); // What: Raw Text String. Why: The checks read the page the way a crawler without JavaScript does. How: This fetches the source's root path and reads its HTML.


		expect( rawTexStr ).toContain( "<title>Hair Designs | Hair Salon in Carson's Corner, Missouri</title>" );                                                                                         // What: Raw Title Assertion. Why: The title has to be the full one, not a bare site name. How: This checks the HTML carries it.
		expect( rawTexStr.match( /<meta name='description'/g ) ).toHaveLength( 1 ); // What: Raw Description Assertion. Why: The page should carry exactly one description for crawlers to read. How: This counts the description tags in the HTML.
		expect( rawTexStr ).toContain( "<meta name='description' content=\"Haircuts, color, perms, and styling by Juli Wilkerson and Keeli Bryan in Carson's Corner, Missouri. By appointment only.\"" ); // What: Raw Description Text Assertion. Why: Crawlers that never run scripts read the description from the raw page, so it has to hold the full text. How: This checks the raw HTML carries the description tag with its whole content.


	} );


}



test( 'the home page names the salon, its town, and its stylists', async ( { page : curPagObj } ) => { // What: Home Head Test. Why: Search listings show the title and description, and nearby visitors search for a salon by town. How: This loads the home page and checks its head tags and its heading against the salon's name, town, and live address.


	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The checks read the home page's head. How: This loads the root path.


	const desConStr = await curPagObj.locator( 'meta[name="description"]' ).getAttribute( 'content' ) ?? ''; // What: Description Content String. Why: The description's wording and length are both checked. How: This reads the tag's content, or an empty string if it's missing.


	await expect( curPagObj ).toHaveTitle( /^Hair Designs .*Carson's Corner, Missouri$/ ); // What: Title Assertion. Why: The title should lead with the salon and name its town. How: This checks it starts with the name and ends with the town.

	expect( ( await curPagObj.title() ).length ).toBeLessThanOrEqual( 60 );                         // What: Title Length Assertion. Why: Search listings and link cards cut long titles off. How: This keeps it to 60 characters or fewer.
	expect( desConStr ).toContain( "Juli Wilkerson and Keeli Bryan in Carson's Corner, Missouri" ); // What: Description Stylists Assertion. Why: The summary should say who does the work and where. How: This checks the description names both stylists and the town.
	expect( desConStr.length ).toBeGreaterThanOrEqual( 120 );                                       // What: Description Minimum Assertion. Why: Link preview checkers flag a description under 120 characters as short. How: This checks it runs at least 120 characters.
	expect( desConStr.length ).toBeLessThanOrEqual( 125 );                                          // What: Description Maximum Assertion. Why: Phones cut a summary off around 125 characters. How: This checks it stays within that.

	await expect( curPagObj.locator( 'meta[name="description"]' ) ).toHaveCount( 1 );                        // What: Single Description Assertion. Why: Two descriptions would leave search engines to pick one. How: This checks there's exactly one.
	await expect( curPagObj.locator( 'meta[name="author"]' ) ).toHaveAttribute( 'content', 'Hair Designs' ); // What: Author Assertion. Why: A real business's site names the business as its author. How: This checks the author tag.
	await expect( curPagObj.locator( 'link[rel="canonical"]' ) ).toHaveAttribute( 'href', LIV_URL_STR );     // What: Canonical Assertion. Why: Every address Netlify serves the site at should count as the live one. How: This checks the canonical link names the live address.
	await expect( curPagObj.locator( 'meta[name="robots"]' ) ).toHaveCount( 0 );                             // What: Indexable Assertion. Why: The home page has to stay findable. How: This checks it carries no robots tag that could keep it out.
	await expect( curPagObj.getByRole( 'heading', { level : 1 } ) ).toHaveCount( 1 );                        // What: Single Heading Assertion. Why: One h1 tells search engines and screen readers what the page is about. How: This checks there's exactly one.


} );



test( 'the structured data matches what the page shows', async ( { page : curPagObj } ) => { // What: Structured Data Test. Why: Search engines may show the salon's details from the JSON-LD, so the details it carries have to be true, and the ones the page shows have to match it. How: This reads the JSON-LD and checks each detail against the page's own text and links.


	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The structured data lives on the home page. How: This loads the root path.


	const ldjTexStr = await curPagObj.locator( 'script[type="application/ld+json"]' ).textContent() ?? '{}';                                                           // What: Linked-Data-JSON Text String. Why: The structured data is read as written in the page. How: This reads the script's text, or an empty object if it's missing.
	const pagTexStr = await curPagObj.locator( 'body' ).textContent() ?? '';                                                                                           // What: Page Text String. Why: Every claim has to appear on the page. How: This reads the page's text as written, before CSS uppercases any of it.
	const telHreArr = await curPagObj.locator( 'a[href^="tel:"]' ).evaluateAll( ( ancEleArr ) => ancEleArr.map( ( ancCurEle ) => ancCurEle.getAttribute( 'href' ) ) ); // What: Telephone Href Array. Why: The structured data's phone has to be the number the page's call links dial. How: This collects every call link's address.

	type LdjNodTyp = { '@id'? : string, '@type'? : string, address? : object, areaServed? : { name : string }[], employee? : { '@id' : string }[], hasOfferCatalog? : { itemListElement : { itemOffered : { name : string } }[] }, jobTitle? : string, name? : string, openingHours? : string, openingHoursSpecification? : object, priceRange? : string, publisher? : { '@id' : string }, sameAs? : string[], telephone? : string, url? : string, worksFor? : { '@id' : string } }; // What: Linked-Data-JSON Node Type. Why: Each node's fields are read by name, and a missing one should read as undefined rather than fail to type check. How: This lists every field the checks read, all optional.

	const ldjGraArr : LdjNodTyp[] = JSON.parse( ldjTexStr )[ '@graph' ] ?? []; // What: Linked-Data-JSON Graph Array. Why: The salon, the stylists, and the site are separate nodes, each checked on its own. How: This parses the text and reads its graph, or an empty list if it's missing.

	const perNodArr = ldjGraArr.filter( ( graNodObj ) => graNodObj[ '@type' ] === 'Person' );                              // What: Person Node Array. Why: Both stylists' details are checked together. How: This collects their nodes.
	const salNodObj = ldjGraArr.find( ( graNodObj ) => graNodObj[ '@type' ] === 'HairSalon' ) ?? {};                       // What: Salon Node Object. Why: The salon's details are checked together. How: This finds its node, or an empty object if it's missing.
	const serNamArr = salNodObj.hasOfferCatalog?.itemListElement.map( ( offCurObj ) => offCurObj.itemOffered.name ) ?? []; // What: Service Name Array. Why: Each service the data offers has to be one the page shows. How: This collects the offered services' names, or an empty list if the catalog is missing.
	const webNodObj = ldjGraArr.find( ( graNodObj ) => graNodObj[ '@type' ] === 'WebSite' ) ?? {};                         // What: WebSite Node Object. Why: The site's details are checked together. How: This finds its node, or an empty object if it's missing.


	expect( [ salNodObj.name, salNodObj.url, webNodObj.name, webNodObj.url ] ).toEqual( [ 'Hair Designs', LIV_URL_STR, 'Hair Designs', LIV_URL_STR ] );                                            // What: Salon Name Assertion. Why: The salon and the site have to carry the name and live address the site uses everywhere. How: This checks both nodes' names and addresses.
	expect( [ salNodObj[ '@id' ], ...perNodArr.map( ( perCurObj ) => perCurObj[ '@id' ] ) ] ).toEqual( [ `${ LIV_URL_STR }#salon`, `${ LIV_URL_STR }#juli`, `${ LIV_URL_STR }#keeli` ] );          // What: Node IDs Assertion. Why: The links between the nodes only hold if each node carries its ID. How: This checks the salon and both stylists name their IDs on the live address.
	expect( [ webNodObj.publisher?.[ '@id' ], ...perNodArr.map( ( perCurObj ) => perCurObj.worksFor?.[ '@id' ] ) ] ).toEqual( Array( 3 ).fill( salNodObj[ '@id' ] ) );                             // What: Salon Links Assertion. Why: Search engines join the nodes by their IDs, so the salon has to publish the site and employ both stylists. How: This checks each link points at the salon's node.
	expect( salNodObj.employee?.map( ( empCurObj ) => empCurObj[ '@id' ] ) ).toEqual( perNodArr.map( ( perCurObj ) => perCurObj[ '@id' ] ) );                                                      // What: Employee Links Assertion. Why: The salon's employees have to be the two stylist nodes. How: This checks its employee list names each of them.
	expect( perNodArr.map( ( perCurObj ) => [ perCurObj.name, perCurObj.jobTitle ] ) ).toEqual( [ [ 'Juli Wilkerson', 'Licensed Cosmetologist' ], [ 'Keeli Bryan', 'Licensed Cosmetologist' ] ] ); // What: Stylists Assertion. Why: The people in the data have to be the salon's two cosmetologists. How: This checks their names and titles.
	expect( pagTexStr ).toContain( 'Licensed Cosmetologists' ); // What: Title Shown Assertion. Why: The stylists' title in the data has to be visible on the page. How: This checks the page shows it.


	for ( const perCurObj of perNodArr ) expect( pagTexStr ).toContain( perCurObj.name ); // What: Stylists Shown Assertion. Why: Each name in the data has to be visible on the page. How: This checks the page shows each stylist's name.



	expect( telHreArr.length ).toBeGreaterThan( 0 ); // What: Call Link Presence Assertion. Why: A phone in the data is only honest if the page offers it. How: This checks the page has call links.


	for ( const telHreStr of telHreArr ) expect( telHreStr?.replace( /\D/g, '' ) ).toBe( ( salNodObj.telephone ?? '' ).replace( /\D/g, '' ) ); // What: Phone Match Assertion. Why: Every call link and the data must dial the same number. How: This compares their digits.



	expect( pagTexStr ).toContain( '417-988-6239' );                                                               // What: Phone Shown Assertion. Why: The number in the data has to be visible on the page. How: This checks the page shows it.
	expect( salNodObj.address ).toEqual( { '@type' : 'PostalAddress', addressCountry : 'US', addressLocality : "Carson's Corner", addressRegion : 'MO', postalCode : '65668', streetAddress : '24579 State Hwy 254' } ); // What: Address Assertion. Why: The data has to give the salon's exact street address. How: This checks every part of it.
	expect( pagTexStr ).toContain( "24579 State Hwy 254 · Carson's Corner, Mo. 65668" );                           // What: Address Shown Assertion. Why: The address in the data has to be visible on the page. How: This checks the page shows it whole.
	expect( [ salNodObj.openingHours, salNodObj.openingHoursSpecification ] ).toEqual( [ undefined, undefined ] ); // What: No Hours Assertion. Why: The salon works by appointment, so the data must not claim regular hours. How: This checks the salon node carries none.
	expect( pagTexStr ).toContain( 'By Appointment' );                                                             // What: Appointment Shown Assertion. Why: The page has to say why no hours are listed. How: This checks it shows "By Appointment".
	expect( salNodObj.priceRange ).toBe( '$20-100' );                                                              // What: Price Range Assertion. Why: Google's rich results ask a local business for its price range, and the salon's runs from $20 to $100. How: This checks the salon node gives it in Google's own range form.
	expect( pagTexStr ).toContain( '$20 to $100' );                                                                // What: Price Range Shown Assertion. Why: The range in the data has to be visible on the page. How: This checks the page's text gives the same two ends, as the Contact section's "Prices" row does.
	expect( salNodObj.areaServed ).toHaveLength( Object.keys( ARE_TAG_OBJ ).length );                              // What: Service Area Count Assertion. Why: The data and the area lookup have to list the same areas, so neither can gain one the other lacks. How: This checks the data names exactly as many areas as the lookup pairs.


	for ( const areSerObj of salNodObj.areaServed ?? [] ) { // What: Service Area Loop. Why: Every area the data names has to be one the page shows. How: This walks the salon node's areaServed entries, each an object holding the area's name.


		expect( ARE_TAG_OBJ ).toHaveProperty( [ areSerObj.name ] ); // What: Area Paired Assertion. Why: An area with no tag paired to it would go unchecked. How: This checks the lookup has the data's area name as a key.

		await expect( curPagObj.getByRole( 'listitem' ).filter( { hasText : ARE_TAG_OBJ[ areSerObj.name ] } ) ).toHaveCount( 1 ); // What: Area Tag Shown Assertion. Why: Each area in the data has to appear on the page as its own tag. How: This checks one list item holds the tag text paired with the area's name.


	}



	expect( serNamArr ).toHaveLength( 6 ); // What: Service Count Assertion. Why: The data should offer the six services the page shows. How: This checks the catalog lists six.


	for ( const serNamStr of serNamArr ) expect( pagTexStr ).toContain( serNamStr ); // What: Services Shown Assertion. Why: Each service in the data has to be visible on the page. How: This checks the page shows each service's name.



	expect( salNodObj.sameAs ).toEqual( [ FAC_URL_STR ] ); // What: Facebook Page Assertion. Why: The data should point to the salon's one other home on the web. How: This checks sameAs lists the Facebook page alone.

	await expect( curPagObj.locator( `a[href="${ FAC_URL_STR }"]` ).first() ).toBeAttached(); // What: Facebook Shown Assertion. Why: The page in the data has to be one the site links to. How: This checks the page has a link to it, the one in the phone menu.


} );

// #endregion Home Page Checks



// #region Not Found Page Checks

test( 'the 404 page stays out of search results', async ( { page : curPagObj } ) => { // What: Not Found Head Test. Why: The host answers every unknown address with a 200, so the 404 page must ask not to be indexed. How: This loads an unknown address and checks its robots tag, canonical, title, description, and heading.


	await curPagObj.goto( '/no-such-page' ); // What: Unknown Address Open Call. Why: Every unknown path shows the 404 page. How: This loads one.

	await expect( curPagObj.locator( 'meta[name="robots"]' ) ).toHaveAttribute( 'content', 'noindex' ); // What: Noindex Assertion. Why: Search engines must leave the page out. How: This checks the robots tag.
	await expect( curPagObj.locator( 'link[rel="canonical"]' ) ).toHaveCount( 0 );                      // What: No Canonical Assertion. Why: The home page's canonical would claim this page is a copy of it. How: This checks the page has none.
	await expect( curPagObj ).toHaveTitle( 'Page Not Found | Hair Designs' );                           // What: Not Found Title Assertion. Why: The page needs a title of its own. How: This checks it.
	await expect( curPagObj.locator( 'meta[name="description"]' ) ).toHaveCount( 1 );                   // What: Single Description Assertion. Why: The noindex page keeps the site's one description rather than adding a second. How: This checks there's exactly one.
	await expect( curPagObj.getByRole( 'heading', { level : 1 } ) ).toHaveCount( 1 );                   // What: Single Heading Assertion. Why: Every page should have exactly one h1. How: This checks the 404 page has one.


} );

// #endregion Not Found Page Checks



// #region Social Preview Checks

test( 'the social preview tags are complete', async ( { page : curPagObj } ) => { // What: Social Tags Test. Why: A link shared anywhere should show a full card that matches the page. How: This loads the home page and checks every social tag, its absolute URLs, and its copy against the page's own title and description.


	await curPagObj.goto( '/' ); // What: Home Load Call. Why: Link scrapers read the page every route shares. How: This opens the home page.


	const socTagArr = await curPagObj.locator( 'meta[property^="og:"], meta[name^="twitter:"]' ).evaluateAll( ( tagEleArr ) => tagEleArr.map( ( tagCurEle ) => [ tagCurEle.getAttribute( 'property' ) || tagCurEle.getAttribute( 'name' ) || '', tagCurEle.getAttribute( 'content' ) || '' ] ) ); // What: Social Tag Array. Why: Each social tag is read as a key and value, so the required keys and their values can be checked. How: This reads each Open Graph and Twitter tag as a key and content pair.
	const socTagObj = Object.fromEntries( socTagArr ); // What: Social Tag Object. Why: Tags are easier to check by key. How: This turns the pairs into an object.


	expect( Object.keys( socTagObj ) ).toEqual( expect.arrayContaining( SOC_KEY_ARR ) ); // What: Complete Tags Assertion. Why: A missing tag leaves part of the card blank. How: This checks every required key is present, allowing optional extras.
	expect( [ socTagObj[ 'og:image' ], socTagObj[ 'og:url' ], socTagObj[ 'twitter:image' ] ] ).toEqual( [ `${ LIV_URL_STR }og-image-2.png`, LIV_URL_STR, `${ LIV_URL_STR }og-image-2.png` ] );     // What: Absolute URLs Assertion. Why: Scrapers can't resolve a relative address. How: This checks each URL tag names the live HTTPS address.
	expect( [ socTagObj[ 'og:image:type' ], socTagObj[ 'og:image:width' ], socTagObj[ 'og:image:height' ] ] ).toEqual( [ 'image/png', '1200', '630' ] );                                           // What: Image Facts Assertion. Why: The tags have to describe the file they point at. How: This checks the type and size they give.
	expect( [ socTagObj[ 'og:title' ], socTagObj[ 'twitter:title' ] ] ).toEqual( [ await curPagObj.title(), await curPagObj.title() ] );                                                           // What: Title Match Assertion. Why: A card should name the page the way its tab does. How: This checks both card titles match the page title.
	expect( [ socTagObj[ 'og:description' ], socTagObj[ 'twitter:description' ] ] ).toEqual( Array( 2 ).fill( await curPagObj.locator( 'meta[name="description"]' ).getAttribute( 'content' ) ) ); // What: Description Match Assertion. Why: A card should sum the page up the way its search listing does. How: This checks both card descriptions match the page's description.

	await expect( curPagObj.locator( 'meta[name="theme-color"]' ) ).toHaveAttribute( 'content', '#2b3245' ); // What: Theme Color Assertion. Why: Mobile browsers and Discord's embeds read it, and it should be the bar's navy. How: This checks the tag's color.


} );



test( 'the social preview image is a 1,200x630 PNG under 300 KB', async ( { request : reqCotObj } ) => { // What: Preview Image Test. Why: The social tags promise a 1,200x630 card small enough for WhatsApp. How: This fetches the image, checks its byte count, and reads its size from the PNG's header.


	const imaResObj = await reqCotObj.get( '/og-image-2.png' ); // What: Image Response Object. Why: The image has to exist where the tags point. How: This fetches it from the site.
	const pngBufObj = await imaResObj.body();                   // What: PNG Buffer Object. Why: The image's size is written in its header. How: This reads the response bytes.


	expect( imaResObj.headers()[ 'content-type' ] ).toBe( 'image/png' );                               // What: PNG Type Assertion. Why: The tags promise a PNG. How: This checks the served type.
	expect( pngBufObj.length ).toBeLessThan( 300 * 1024 );                                             // What: PNG Bytes Assertion. Why: WhatsApp drops a preview image of 300 KB or more. How: This checks the file's byte count.
	expect( [ pngBufObj.readUInt32BE( 16 ), pngBufObj.readUInt32BE( 20 ) ] ).toEqual( [ 1200, 630 ] ); // What: PNG Size Assertion. Why: The tags promise 1,200 by 630 pixels. How: This reads the width and height the header stores after the file's signature and chunk heading.


} );



test( 'every icon the head links to is served at its size', async ( { page : curPagObj, request : reqCotObj } ) => { // What: Icons Test. Why: Browsers and apps fetch the icons the head names, and a missing or wrong-sized one shows a blank or blurry mark. How: This reads every icon link and checks each file exists and, for PNGs, has the size its link promises.


	await curPagObj.goto( '/' ); // What: Home Load Call. Why: The icon links live in the page's head. How: This opens the home page.


	const icoLinArr = await curPagObj.locator( 'link[rel="icon"], link[rel="apple-touch-icon"]' ).evaluateAll( ( linEleArr ) => linEleArr.map( ( linCurEle ) => [ linCurEle.getAttribute( 'href' ) || '', linCurEle.getAttribute( 'sizes' ) || '' ] ) ); // What: Icon Link Array. Why: Each icon is checked against its own link. How: This reads every icon link's address and size.


	expect( icoLinArr.length ).toBe( 7 ); // What: Icon Count Assertion. Why: The set is the SVG, the ICO, four PNG sizes, and the Apple touch icon. How: This checks all seven are linked.


	for ( const [ icoHreStr, icoSizStr ] of icoLinArr ) { // What: Icon Check Loop. Why: Every linked icon has to be real. How: This fetches each one in turn.


		const icoResObj = await reqCotObj.get( icoHreStr ); // What: Icon Response Object. Why: The icon has to exist where its link points. How: This fetches it.
		const icoBufObj = await icoResObj.body();           // What: Icon Buffer Object. Why: A PNG's size is written in its header. How: This reads the bytes.


		expect( icoResObj.ok() ).toBe( true ); // What: Icon Served Assertion. Why: A missing icon falls through to the app's HTML. How: This checks the file is served.



		if ( icoHreStr.endsWith( '.svg' ) ) { // What: SVG Icon Guard. Why: The SVG icon has no fixed size to check. How: This checks it's served as an SVG and moves on.


			expect( icoResObj.headers()[ 'content-type' ] ).toContain( 'image/svg+xml' ); // What: SVG Type Assertion. Why: Browsers only draw an SVG favicon served as one. How: This checks the served type.



			continue; // What: SVG Skip. Why: The size checks below don't apply to it. How: This moves on to the next icon.


		}



		if ( icoSizStr === 'any' ) { // What: ICO Header Guard. Why: favicon.ico isn't a PNG and has no single size. How: This checks its header marks it an icon file and moves on.


			expect( icoBufObj.readUInt16LE( 2 ) ).toBe( 1 ); // What: ICO Type Assertion. Why: The file has to be a real icon file. How: This checks its header's type field reads 1.



			continue; // What: ICO Skip. Why: The PNG size check below doesn't apply to it. How: This moves on to the next icon.


		}



		expect( `${ icoBufObj.readUInt32BE( 16 ) }x${ icoBufObj.readUInt32BE( 20 ) }` ).toBe( icoSizStr ); // What: PNG Icon Size Assertion. Why: Each PNG should be the size its link promises. How: This reads the width and height from its header.


	}


} );

// #endregion Social Preview Checks



// #region Crawler File Checks

test( 'robots.txt lets crawlers in and names the sitemap', async ( { request : reqCotObj } ) => { // What: Robots File Test. Why: A real salon wants every page crawled and its sitemap found. How: This fetches robots.txt and checks its rules.


	const robResObj = await reqCotObj.get( '/robots.txt' ); // What: Robots Response Object. Why: The file is read the way a crawler reads it. How: This fetches it from the site.
	const robTexStr = await robResObj.text();               // What: Robots Text String. Why: The rules are checked as written. How: This reads the response body.


	expect( robResObj.ok() ).toBe( true );                                   // What: Robots Served Assertion. Why: A missing robots.txt would fall through to the app. How: This checks the file is served.
	expect( robTexStr ).toMatch( /User-agent: \*\nAllow: \// );              // What: Allow All Assertion. Why: Every crawler should be let in. How: This checks the wildcard group allows the whole site.
	expect( robTexStr ).not.toMatch( /Disallow: \// );                       // What: No Block Assertion. Why: Nothing should be blocked from crawling. How: This checks no group disallows the site.
	expect( robTexStr ).toContain( `Sitemap: ${ LIV_URL_STR }sitemap.xml` ); // What: Sitemap Line Assertion. Why: Crawlers find the sitemap from here. How: This checks it names the sitemap's absolute address.


} );



test( 'the sitemap lists the home page alone', async ( { request : reqCotObj } ) => { // What: Sitemap Test. Why: The sitemap should list every indexable page and nothing else. How: This fetches it and checks its one entry.


	const sitResObj = await reqCotObj.get( '/sitemap.xml' ); // What: Sitemap Response Object. Why: The file is read the way a crawler reads it. How: This fetches it from the site.
	const sitTexStr = await sitResObj.text();                // What: Sitemap Text String. Why: Its entries are checked as written. How: This reads the response body.


	expect( sitResObj.ok() ).toBe( true );                                                            // What: Sitemap Served Assertion. Why: A missing sitemap would fall through to the app. How: This checks the file is served.
	expect( sitTexStr.match( /<loc>([^<]*)<\/loc>/g ) ).toEqual( [ `<loc>${ LIV_URL_STR }</loc>` ] ); // What: Home Entry Assertion. Why: The home page is the only indexable page. How: This checks the sitemap's entries are exactly its canonical address.


} );



test( 'llms.txt sums up the salon as the page does', async ( { page : curPagObj, request : reqCotObj } ) => { // What: AI Summary Test. Why: An AI assistant may repeat what the file says, so it has to be real text rather than the app's page, and true to the site. How: This fetches the file and checks its type, its opening lines, its link to the home page, and its phone, address, services, and areas against the page.


	const llmResObj = await reqCotObj.get( '/llms.txt' ); // What: Large-Language-Model Response Object. Why: The file is read the way an AI tool reads it. How: This fetches it from the site.
	const llmTexStr = await llmResObj.text();             // What: Large-Language-Model Text String. Why: Its lines are checked as written. How: This reads the response body.


	await curPagObj.goto( '/' ); // What: Home Open Call. Why: The file's facts are compared with the page's. How: This loads the root path.


	const llmPhoStr = llmTexStr.match( /^- Phone: (.+)$/m )?.[ 1 ] ?? 'missing';                // What: Large-Language-Model Phone String. Why: The number is checked against the page. How: This reads the file's phone line.
	const pagTexStr = await curPagObj.locator( 'body' ).textContent() ?? '';                    // What: Page Text String. Why: The details in the file have to be the ones the page shows. How: This reads the page's text as written.
	const serTitArr = await curPagObj.locator( '#services' ).locator( 'h3' ).allTextContents(); // What: Service Title Array. Why: The file has to list the services the page offers. How: This reads the Services cards' headings.


	expect( llmResObj.headers()[ 'content-type' ] ).toMatch( /^text\/plain/ );             // What: Plain Text Assertion. Why: The app's page would answer in the file's place if it went missing. How: This checks the type the server sends.
	expect( llmTexStr ).toMatch( /^# Hair Designs\n\n> [^\n]*Carson’s Corner, Missouri/ ); // What: Opening Lines Assertion. Why: The format opens with one top heading, then a summary in a quote. How: This checks both, and that the summary names the town.
	expect( llmTexStr ).toContain( `](${ LIV_URL_STR })` );                                // What: Home Link Assertion. Why: An assistant should be able to reach the site itself. How: This checks the file links the home page's live address.
	expect( llmTexStr ).toContain( '24579 State Hwy 254, Carson’s Corner, Mo. 65668' );    // What: Address Assertion. Why: A wrong address would send visitors elsewhere. How: This checks the file gives the salon's street address.
	expect( llmTexStr ).toContain( '$20 to $100' );                                        // What: Price Range Assertion. Why: The file should quote the prices the page does. How: This checks it gives the range the page's "Prices" row shows.
	expect( llmTexStr ).toContain( FAC_URL_STR );                                          // What: Facebook Assertion. Why: The file should point to the page the site links to. How: This checks it names its address.
	expect( pagTexStr ).toContain( llmPhoStr );                                            // What: Phone Match Assertion. Why: A wrong number would send callers elsewhere. How: This checks the page shows the file's number.
	expect( serTitArr ).toHaveLength( 6 );                                                 // What: Service Count Assertion. Why: An empty list would pass the loop below without checking a service. How: This checks the page has six cards.


	for ( const finTexStr of [ ...serTitArr, ...Object.values( ARE_TAG_OBJ ) ] ) expect( llmTexStr.replaceAll( '’', "'" ) ).toContain( finTexStr.replaceAll( '’', "'" ) ); // What: Services And Areas Loop. Why: The file has to list every service and place the page does. How: This looks for each card's title and each area tag's text in the file.


} );



test( 'the redirects file sends unknown addresses to the 404 page, with a 404 status in /.well-known/', ( { browserName : broNamStr } ) => { // What: Redirects File Test. Why: The 404 tests reach the page through Vite's own fallback, so only this file shows what Netlify serves for an unknown address, and AI tools looking for a manifest in /.well-known/ would read a page there as a broken one. How: This reads public/_redirects and checks it holds both rules, the folder's first and the catch-all last.


	test.skip( broNamStr !== 'chromium', 'This check reads a file, which is the same in every engine, so it runs in Chromium only.' ); // What: Chromium Only Skip. Why: Reading the same file three times proves nothing more. How: This skips the check outside Chromium.



	const rulLinArr = readFileSync( RED_FIL_STR, 'utf8' ).split( '\n' ).filter( ( linCurStr ) => linCurStr.trim() && !linCurStr.startsWith( '#' ) ); // What: Rule Line Array. Why: Only rules decide what Netlify serves. How: This reads the file and keeps its lines that are neither blank nor comments.


	expect( rulLinArr.map( ( linCurStr ) => linCurStr.trim().split( /\s+/ ) ) ).toEqual( [ [ '/.well-known/*', '/404.html', '404' ], [ '/*', '/404.html', '200' ] ] ); // What: Rules Assertion. Why: Netlify matches rules top to bottom, so the catch-all has to come last, or it would hide the folder's rule. How: This checks both rules' paths, targets, and statuses, in order.


} );

// #endregion Crawler File Checks

// #endregion Module Init


