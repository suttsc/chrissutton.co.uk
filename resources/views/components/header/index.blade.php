<header class="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-8 px-5 py-5 sm:px-8">
    <a href="/" class="flex min-h-11 items-center gap-3 text-lg font-semibold hover:text-coral-pale">
        <span aria-hidden="true" class="h-5 w-5 bg-white"></span>
        chrissutton.co.uk
    </a>
    <nav aria-label="Main">
        <a href="/about" @if (request()->is('about')) aria-current="page" @endif
           class="flex min-h-11 items-center text-lg underline underline-offset-4 hover:text-coral-pale">About</a>
    </nav>
</header>
