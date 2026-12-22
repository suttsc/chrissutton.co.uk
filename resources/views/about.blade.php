@php
    $skills = [
        'Languages' => 'PHP 8.4, JavaScript, MySQL, MSSQL, C#, HTML/CSS',
        'Frameworks' => 'Laravel, Filament, Livewire, Alpine.js, Vue.js, Tailwind',
        'DevOps and tools' => 'AWS (Lambda, EC2, RDS, S3), Redis, Git, CI/CD, Sentry, Jira, AI tools (code, chat, APIs)',
        'Practices' => 'Static analysis (PHPStan), automated testing (Pest PHP), SOLID principles',
    ];
@endphp
<x-layout title="About Chris Sutton"
          description="Chris Sutton's CV: lead PHP and Laravel developer in Taunton, Somerset, with 12 years of web development.">
    <div class="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
        <div class="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
            <img src="/profile.jpg" alt="Chris Sutton" width="224" height="224"
                 class="h-40 w-40 shrink-0 object-cover sm:h-56 sm:w-56">
            <div>
                <h1 class="text-5xl font-bold tracking-tight sm:text-7xl">Chris Sutton</h1>
                <p class="mt-3 text-xl font-semibold sm:text-2xl">Lead PHP and Laravel Developer</p>
                <p class="mt-2 text-lg text-indigo-pale">12 years of web development, 5 years of Laravel</p>
                <p class="text-lg text-indigo-pale">Taunton, Somerset, UK</p>
            </div>
        </div>

        <section class="mt-14 max-w-3xl">
            <h2 class="text-3xl font-bold tracking-tight">Summary</h2>
            <p class="mt-4 text-lg leading-relaxed text-indigo-pale">
                I've spent 12 years in web development, the last 5 specialising in Laravel. I've built
                eCommerce platforms, led projects that increased client revenue, and mentored junior
                developers. Much of my work involves integrating third-party services and solving complex
                problems.
            </p>
        </section>

        <section class="mt-14 max-w-3xl">
            <h2 class="text-3xl font-bold tracking-tight">Key skills</h2>
            <dl class="mt-4 text-lg leading-relaxed">
                @foreach ($skills as $name => $list)
                    <div class="border-t border-white/25 py-4 sm:flex sm:gap-6">
                        <dt class="font-semibold sm:w-48 sm:shrink-0">{{ $name }}</dt>
                        <dd class="text-indigo-pale">{{ $list }}</dd>
                    </div>
                @endforeach
            </dl>
        </section>
    </div>
</x-layout>
