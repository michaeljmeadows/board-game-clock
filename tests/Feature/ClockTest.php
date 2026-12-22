<?php

declare(strict_types=1);

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ClockTest extends TestCase
{
    #[Test]
    public function clock_page_renders(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('Board Game Clock')
            ->assertCookieMissing('board-game-clock-session');
    }

    #[Test]
    public function health_check_responds(): void
    {
        $this->get('/up')->assertOk();
    }
}
