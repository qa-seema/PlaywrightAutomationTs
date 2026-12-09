import { test, expect } from '@playwright/test';


// 1. Sign in and create a first booking by filtering for Conference events in Hyderabad with search text World, 
// selecting quantity 1, and completing checkout with deterministic customer details.

test('Sign in and create a first booking ', async ({ page }) => {
  const emaiId = 'student@example.com';
  const usertName = 'qaStudent';

  // Sign in 
  await page.goto('/login');
  await page.locator('#email').fill(emaiId);
  await page.locator('#password').fill('secret123');
  await page.locator('#login-btn').click();

  // create a first booking by filtering for Conference events in Hyderabad with search text World, 
  // selecting quantity 1, and completing checkout with deterministic customer details.

  // Click on Browse Events → button
  const BrowseEvents = page.locator('a[href="/events"]').filter({ hasText: 'Browse Events →' });
  await BrowseEvents.click();

  // Search with text World 
  const eventSearch = await page.getByPlaceholder('Search events, venues…');
  await eventSearch.fill('World');
  await page.locator('a[href="/events/283"]').filter({ hasText: "Book Now" }).click();

  // select quantity and checkout
  const customerName = page.locator('#customerName');
  const customerEmail = page.locator('#customer-email');
  const phone = page.locator('#phone');
  const confirmBooking = page.locator('#confirm-booking');
  await customerName.fill(usertName);
  await customerEmail.fill(emaiId);
  await phone.fill('9999999999');
  await confirmBooking.click();

  // 2. Capture the returned event title, booking reference, ticket count, total text, and customer email from that first booking.
  // Capture event title 
  const eventTitle_1 = await page.locator('h1').filter({ hasText: 'World Tech Summit' }).innerText();
  console.log(eventTitle_1);

  // Capture booking reference
  const bookingRef_1 = await page.locator('span[class*="booking-ref"]').first().innerText();
  console.log(bookingRef_1);

  // Capture ticket count
  const ticketCount_1 = await page.locator('//span[text()="Tickets"]/following::span[1]').innerText()
  console.log(ticketCount_1);

  // Capture total text
  const totalAmount_1 = await page.locator('//span[text()="Total"]/following::span[1]').innerText()
  console.log(totalAmount_1);

  // Capture customer email
  const customerEmailText = await page.locator('//span[text()="Customer"]/following::span[1]').innerText()
  console.log(customerEmailText);

  // 3. Confirm the first event title is World Tech Summit, the booking reference is non-empty, and the ticket count is 1.
  // Confirm the first event title is World Tech Summit
  await expect(eventTitle_1).toBe('World Tech Summit');

  //the booking reference is non-empty
  await expect(bookingRef_1).toBeTruthy();

  //the ticket count is 1.
  await expect(ticketCount_1).toBe('1');

  // 4. Return to the Events catalog and create a second booking by filtering for Festival events in Delhi with search 
  // 5. Capture the second booking payload and confirm its reference and event title differ from the first booking, with ticket count 2.
  // text Dilli and quantity 2.

  // Return to the Events catalog
  await page.locator('#nav-events').click();

  //. create a second booking by filtering for Festival events in Delhi with search text Dilli 
  await eventSearch.fill('Dilli');
  await page.locator('a[href="/events/285"]').filter({ hasText: "Book Now" }).click();
  await page.locator('//button[contains(text(),"+")]').click()

  await customerName.fill(usertName);
  await customerEmail.fill(emaiId);
  await phone.fill('9999999999');

  // Capture the second booking payload
  page.on('request', async request => {
    if (request.url().includes('/api/bookings')) {
      const requestPayload = await request.postDataJSON();
      console.log(requestPayload);
    }
  });

  // Wait for the booking API response
  const responsePromise = page.waitForResponse(response =>
    response.url().includes('/api/bookings')
  );

  // Click confirm booking
  await confirmBooking.click();

  // Capture response status and response body
  const response = await responsePromise;
  console.log('Response Status:', response.status());
  expect(response.status()).toBe(201);
  const responseData = await response.json();
  console.log('Response Body:', responseData);

  // confirm its reference and event title differ from the first booking, with ticket count 2.
  const bookingRef_2 = responseData.data.bookingRef;
  const eventTitle_2 = responseData.data.event.title;
  const ticketCount_2 = responseData.data.quantity;
  const totalAmount_2 = responseData.data.totalPrice;
  const bookingId_2 = responseData.data.id;
  expect(bookingRef_2).not.toBe(bookingRef_1);
  expect(eventTitle_1).not.toBe(eventTitle_2);
  expect(ticketCount_2).toBe(2);

  // 6. Open My Bookings and locate both cards by booking reference text only. Do not assume card order.
  // 7. Confirm each matched card is visible and shows confirmed status.
  // Open My Bookings 
  const myBookings = page.locator('#nav-bookings');
  await myBookings.click();

  // locate both cards by booking reference text 
  const eventCard_1 = await page.getByText(bookingRef_1).textContent();
  const eventCard_2 = await page.getByText(bookingRef_2).textContent();
  console.log('First event booking reference: ' + eventCard_1);
  console.log('Second event booking reference: ' + eventCard_2);
  //Confirm each matched card is visible and shows confirmed status.
 await expect(page.getByText(bookingRef_1)).toBeVisible();
await expect(page.getByText(bookingRef_2)).toBeVisible();
  await expect(page.locator(`//span[text()="${eventCard_1}"]/following-sibling::span`).first()).toHaveText('confirmed');
  await expect(page.locator(`//span[text()="${eventCard_2}"]/following-sibling::span`).first()).toHaveText('confirmed');

  // 8. On each card, confirm event title, ticket count text, and total text match the stored booking payload for that reference.
  // confirm event title 
  await expect(page.locator(`//span[text()="${eventCard_1}"]/following::h3`).first()).toHaveText(eventTitle_1);
  await expect(page.locator(`//span[text()="${eventCard_2}"]/following::h3`).first()).toHaveText(eventTitle_2);

  // confirm ticket count text 
  await expect(page.locator(`//span[text()="${eventCard_1}"]/following::div/span[2]`).first()).toContainText(ticketCount_1);
  await expect(page.locator(`//span[text()="${eventCard_2}"]/following::div/span[2]`).first()).toContainText(String(ticketCount_2));

  // confirm total text 
  await expect(page.locator(`//span[text()="${eventCard_1}"]/following::div/p`).first()).toContainText(totalAmount_1);
  await expect(page.locator(`//span[text()="${eventCard_2}"]/following::div/p`).first()).toContainText(totalAmount_2);


  // 9. Open the first booking’s detail page from its matched card and confirm breadcrumb or header reference, 
  // main event title, customer email, payment summary tickets/total, and a numeric booking id.

  // Open the first booking’s detail page from its matched card
  //await page.getByText(bookingRef_1).getByRole('button',{name: 'View Details'}).click();
  await page.locator(`//span[text()="${eventCard_1}"]/following::button[text()="View Details"]`).first().click();

  // confirm breadcrumb or header reference, 
  await expect(page.locator(`//a/following::span[text()="${eventCard_1}"]][1]`)).toBeTruthy();

  // confirm main event title
  await expect(page.locator('//h1')).toHaveText(eventTitle_1);

  // confirm  customer email
  await expect(page.locator('//span[text()="Email"]/following-sibling::span')).toHaveText(emaiId);

  // confirm payment summary tickets/total
  const paymentSummary_1 = await page.locator('//h2[text()="Payment Summary"]/following-sibling::div').textContent();
  console.log(paymentSummary_1);
  expect(paymentSummary_1).toContain('Tickets');
  expect(paymentSummary_1).toContain('1');
  expect(paymentSummary_1).toContain('Total Paid');
  expect(paymentSummary_1).toContain('$1,500');

  // confirm a numeric booking id.
  const bookingId = await page.locator('//span[text()="Booking ID"]/following-sibling::span').textContent();
  console.log(bookingId);
  expect(bookingId?.trim()).toMatch(/^#?\d+$/);

  // 10. Return to My Bookings, re-find the second booking by reference, open its detail page, and confirm title, tickets (2), total, and that 
  // the first booking’s reference does not appear by mistake.

  // Return to My Bookings
  await myBookings.click();

  // re-find the second booking by reference,  open its detail page
   await page.locator(`//span[text()="${eventCard_2}"]/following::button[text()="View Details"]`).first().click();
  //confirm title, tickets (2), total,
  await expect(page.locator('//h1')).toHaveText(eventTitle_2);
  const paymentSummary_2 = await page.locator('//h2[text()="Payment Summary"]/following-sibling::div').textContent();
  expect(paymentSummary_2).toContain('Tickets');
  expect(paymentSummary_2).toContain('2');
  expect(paymentSummary_2).toContain('Total Paid');
  expect(paymentSummary_2).toContain('$600');

  // the first booking’s reference does not appear by mistake.
  await expect(page.locator('//body')).not.toContainText(bookingRef_1);

  // close page
  await page.close();
});

