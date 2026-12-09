# Human golfer replacement assets (human1)

The X-human and Y-human geometry archives contain replacement adult female
and male body, eye, eyebrow, eyelash and hair meshes derived from MakeHuman
core assets. Photo-based skin/eye/hair textures are supplied alongside them.

Core asset license: CC0 1.0 Universal. MakeHuman credits Data Collection AB,
Joel Palmius and Jonas Hauquier. See:
https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md
https://creativecommons.org/publicdomain/zero/1.0/

Generation used the MIT-licensed Ara 3D Gen pipeline, revision
3d78dcad462feeeb64db7fe667a7c34105a10a45:
https://github.com/TuriaArt/3d-gen-TU

Adult body settings: male muscle .48 / weight .47, female .42 / .43;
proportions .55, age .55, high detail, T-pose. Geometry was fitted offline to
the existing X/Y animation skeletons. Covered body triangles were removed.
Archives use the existing mesh.json layout, with version 2 and a texture list.

Existing polo, trousers, shoes, cap, belt and buckle geometry is retained from
the project's previous X/Y archives. Those existing pieces are NOT newly
licensed as CC0 by this document. Original assets remain in place.
The existing animation assets and Coach Timmy are unchanged.

Runtime uses the same skeleton and animation paths. Version 2 bypasses legacy
waist/neck reshaping and hand/finger bone scaling; eyelid morphs remain enabled.
