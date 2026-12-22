<?php

namespace Tests\Feature;

use Tests\TestCase;

class PagesTest extends TestCase
{
    public function test_the_index_shows_the_squares_and_introduction(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('id="squares"', false);
        $response->assertSee('src="/squares.js"', false);
        $response->assertSee("I'm Chris Sutton, a lead web developer", false);
        $response->assertSee('href="/about"', false);
        $this->assertFileExists(public_path('squares.js'));
    }

    public function test_the_about_page_shows_the_cv(): void
    {
        $response = $this->get('/about');

        $response->assertOk();
        $response->assertSee('Chris Sutton</h1>', false);
        $response->assertSee('Lead PHP and Laravel Developer');
        $response->assertSee('Key skills');
        $response->assertDontSee('looking for');
        $response->assertDontSee('£');
    }

    public function test_the_about_page_uses_root_relative_asset_urls(): void
    {
        $html = (string) $this->get('/about')->getContent();

        preg_match_all('/<img[^>]+src="([^"]+)"/', $html, $matches);

        $this->assertNotEmpty($matches[1]);

        foreach ($matches[1] as $src) {
            $this->assertMatchesRegularExpression('#^(/|https?://|data:)#', $src, "Image [{$src}] must not use a relative URL.");
        }
    }

    public function test_the_article_pages_render(): void
    {
        $this->get(route('articles.index'))->assertOk();
        $this->get(route('articles.show', ['article' => 'example']))->assertOk();
    }

    public function test_unknown_pages_return_not_found(): void
    {
        $this->get('/does-not-exist')->assertNotFound();
    }
}
