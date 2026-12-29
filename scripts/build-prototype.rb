#!/usr/bin/env ruby
# Rakentaa jaettavan prototyypin: Jekyll-build prototyyppiasetuksilla ja
# juuripolkujen (/img/x.jpg, /alkeiskurssit/) muunto suhteellisiksi
# tiedostopoluiksi, jotta sivusto toimii ilman palvelinta.
#
#   ruby scripts/build-prototype.rb [kohdehakemisto]
require "fileutils"
require "pathname"

out = File.expand_path(ARGV[0] || "_prototype")
root = File.expand_path("..", __dir__)
Dir.chdir(root) do
  system("bundle", "exec", "jekyll", "build", "--config", "_config.yml,_config.prototype.yml", "-d", out) or abort("jekyll build failed")
end

%w[CNAME Gemfile Gemfile.lock README.md].each { |f| FileUtils.rm_f(File.join(out, f)) }
FileUtils.rm_rf(Dir[File.join(out, "img/favico/code.txt")])

Dir[File.join(out, "**/*.html")].each do |file|
  depth = Pathname.new(file).relative_path_from(Pathname.new(out)).each_filename.count - 1
  prefix = "../" * depth
  html = File.read(file)
  html.gsub!(/((?:data-)?(?:href|src))="\/(?!\/)([^"#?]*)([^"]*)"/) do
    attr, path, rest = $1, $2, $3
    path = "#{path}index.html" if path.empty? || path.end_with?("/")
    %(#{attr}="#{prefix}#{path}#{rest}")
  end
  # srcset: pilkuilla eroteltu lista "polku leveys"
  html.gsub!(/((?:data-)?srcset)="([^"]*)"/) do
    attr, list = $1, $2
    %(#{attr}="#{list.gsub(%r{(^|,\s*)/(?!/)}) { "#{$1}#{prefix}" }}")
  end
  File.write(file, html)
end
puts "Prototyyppi: #{out}/index.html"
