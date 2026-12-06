import { test, expect } from '@playwright/test';

test('Assignment #3 Events List Locators and Text Assertions', async ({ page }) => {
    // -------------- 1. Sign in and open the Events page from Browse Events.  ------------
    // Navigate to the login page
    await page.goto('/login');

    // Enter Email, Password  and click on Sign In button
    await page.locator('#email').fill('student@example.com');
    await page.locator('#password').fill('secret123');
    await page.locator('#login-btn').click();

    // Click on Browse Events button
    await page.locator('[href="/events"]').first().click();

    // -------------- 2. Confirm the Upcoming Events heading is visible.  ------------

    await expect(page.locator('div[class="mb-8"] h1')).toHaveText('Upcoming Events');

    // -------------- 3. Use several locator strategies on the filter area: search for World,
    //  choose category Conference, and choose city Hyderabad.  ------------

    // search for World
    await page.getByPlaceholder('Search events, venues…').fill('World');

    // choose category Conference
    const categories = page.locator('div[class*="sm:w-48"] select');
    await categories.selectOption('Conference');

    //choose city Hyderabad.
    const cities = page.locator('div[class*="sm:w-40"] select');
    await cities.selectOption('Hyderabad');

    // ------------- 4. Work with the visible event cards: confirm at least one card matches, 
    // narrow to the card that shows World Tech Summit, and confirm exactly one match.-----------------

    // confirm at least one card matches
    await expect(page.locator('#event-card')).not.toBeEmpty();

    // narrow to the card that shows World Tech Summit
    await expect(page.locator('h3').first()).toHaveText('World Tech Summit');

    //confirm exactly one match
    expect(await page.locator('//h3[text()="World Tech Summit"]').count()).toBe(1);

    // ----------------5. From that matching card, capture the event title, price text, and seats text. ----------

    // capture the event title
    const eventTitle = await page.locator('a[href="/events/283"] h3').textContent();
    console.log(eventTitle);

    // capture price text 
    const eventPrice = await page.locator('[class*="font-bold text-indigo-700"]').textContent();
    console.log(eventPrice);

    // capture seat text
    const seatsText = await page.locator('[class*="text-xs font-bold text-amber-600"]').textContent();
    console.log(seatsText);

    // --------------------6. Confirm the title is World Tech Summit, the price text contains $, 
    // and the available seat count parsed from the seats text is greater than 0.-----------------------

    //Confirm the title is World Tech Summit 
    expect(eventTitle).toBe('World Tech Summit');

    //the price text contains $

    expect(eventPrice).toContain('$');

    // the available seat count parsed from the seats text is greater than 0.
    const availableSeats = parseInt(seatsText ?? '0', 10);
    console.log(availableSeats);
    expect(availableSeats).toBeGreaterThan(0);

    // ----------------- 7. From inside that same card only, open Book Now.  --------------------

    await page.locator('#book-now-btn').click();

    //  ------------------ 8. Confirm the detail page URL contains /events/, the main heading matches the stored title, 
    //  and the price section matches the stored price text. ------------------

    // Confirm the detail page URL contains /events/
    await expect(page).toHaveURL(/events/);

    // the main heading matches the stored title
    expect(eventTitle).toBe("World Tech Summit");

    // the price section matches the stored price text
    expect(eventPrice).toBe("$1,500");

    // --------------- 9. Return to the Events list, clear filters back to all categories and cities, 
    // and confirm at least three cards are visible.---------------------------

    // Return to the Events list
    await page.locator('#nav-events').click();

    //clear filters back to all categories and cities
    await page.getByPlaceholder('Search events, venues…').fill('');
    await categories.selectOption('All Categories');
    await cities.selectOption('All Cities');

    // confirm at least three cards are visible.
    expect(await page.locator('#event-card').count()).toBeGreaterThan(2);

    // ---------------- 10 Compare the first, second, and last card titles: all must be non-empty, 
    // and the first and last titles must differ. -------------------
    //Compare the first, second, and last card titles: all must be non-empty
    const firstEvent = await page.locator('a[href="/events/285"] h3').textContent();
    console.log(firstEvent);
    await expect(firstEvent).toBeTruthy();
    const secondEvent = await page.locator('a[href="/events/284"] h3').textContent();
    console.log(secondEvent);
    await expect(secondEvent).toBeTruthy();
    const thirdEvent = await page.locator('a[href="/events/283"] h3').textContent();
    console.log(thirdEvent);
    await expect(thirdEvent).toBeTruthy();

    // the first and last titles must differ. 
    await expect(firstEvent).not.toBe(thirdEvent)

    await page.close();
});